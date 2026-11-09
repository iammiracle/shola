"""Real-time bargaining chat over Socket.IO (chat contract v1, see apps/api/README.md).

Ported from Shola's BargainSocketService.ts. Mounted in the FastAPI app at /socket.io (main.py).
The Bargain session row is the source of truth (Shola kept the state in Redis), so sessions survive
restarts and can be resumed with `bargain:resume`.

DB work runs in worker threads; the LLM calls run on the event loop with no DB session open. Turns on
the same session are serialised with a per-session lock (per process).
"""
import asyncio
import logging
import os
import weakref
from functools import partial
from typing import Optional

import anyio.to_thread
import socketio
from fastapi import HTTPException

from database import SessionFactory
from negotiator import engine
from negotiator.state import AGREED, PENDING_CONFIRMATION, TERMINAL_STATUSES
from session import negotiation
from session.actions import session_action
from session.service import session_service

logger = logging.getLogger(__name__)

MAX_MESSAGE_LENGTH = 1000


def _cors_origins():
    raw = (os.getenv("SOCKET_CORS_ORIGINS") or "*").strip()
    return "*" if raw == "*" else [o.strip() for o in raw.split(",") if o.strip()]


# The widget runs on merchants' storefronts: any origin, no cookies.
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins=_cors_origins(), cors_credentials=False)
asgi_app = socketio.ASGIApp(sio, socketio_path="socket.io")

# Entries disappear once no turn holds or waits for the lock.
_locks: "weakref.WeakValueDictionary[str, asyncio.Lock]" = weakref.WeakValueDictionary()


def _lock(session_slug: str) -> asyncio.Lock:
    lock = _locks.get(session_slug)
    if lock is None:
        lock = asyncio.Lock()
        _locks[session_slug] = lock
    return lock


class ChatError(Exception):
    pass


def _with_db(fn, *args):
    db = SessionFactory()
    try:
        return fn(db, *args)
    except HTTPException as exc:
        db.rollback()
        raise ChatError(str(exc.detail)) from exc
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


async def _db(fn, *args):
    return await anyio.to_thread.run_sync(partial(_with_db, fn, *args))


def _get_session(db, session_slug: str):
    session = session_action(db).get_session_by_slug(session_slug)
    if not session:
        raise ChatError("Session not found")
    return session


def _snapshot(db, session_slug: str) -> negotiation.Snapshot:
    return negotiation.snapshot(_get_session(db, session_slug))


def _save(db, session_slug: str, state, event: str, *messages: dict) -> None:
    session = _get_session(db, session_slug)
    if messages:
        negotiation.append_chats(session, *messages)
    negotiation.apply_state(session, state, event=event)
    db.commit()


def _start(db, store_slug, product_id, variant_id, customer_id) -> dict:
    session = session_service(db).start_session_for_product(store_slug, product_id, variant_id, customer_id)
    snap = negotiation.snapshot(session)
    return {
        "sessionId": session.slug,
        "storeSlug": snap.store_slug,
        "product": {
            "id": snap.product.id,
            "title": snap.product.title,
            "listPrice": snap.product.list_price,
            "currency": snap.product.currency,
        },
        "welcomeMessage": snap.messages[0]["content"] if snap.messages else "",
        "status": snap.state.status,
        "currentOffer": snap.state.current_offer,
    }


def _str(data: dict, key: str, required: bool = True) -> Optional[str]:
    value = (data or {}).get(key)
    if value is None or (isinstance(value, str) and not value.strip()):
        if required:
            raise ChatError(f"{key} is required")
        return None
    if not isinstance(value, (str, int)) or isinstance(value, bool):
        raise ChatError(f"{key} must be a string")
    return str(value).strip()


async def _error(sid, error: str, session_slug: Optional[str] = None) -> None:
    payload = {"error": error}
    if session_slug:
        payload["sessionId"] = session_slug
    await sio.emit("bargain:error", payload, to=sid)


def _ended_payload(session_slug: str, state) -> dict:
    payload = {"sessionId": session_slug, "status": state.status}
    if state.status == AGREED:
        payload["finalPrice"] = state.final_price
    return payload


async def _after_reply(sid, snap: negotiation.Snapshot, state) -> None:
    if state.status == PENDING_CONFIRMATION:
        await sio.emit("bargain:deal_confirmation_required", {
            "sessionId": snap.session_slug, "price": state.current_offer, "currency": snap.product.currency,
        }, to=sid)
    elif state.status in TERMINAL_STATUSES:
        await sio.emit("bargain:session_ended", _ended_payload(snap.session_slug, state), to=sid)


async def _complete(sid, snap, state, reply: str) -> None:
    await sio.emit("bargain:ai_response_complete", {
        "sessionId": snap.session_slug, "message": reply, "status": state.status, "currentOffer": state.current_offer,
    }, to=sid)
    await _after_reply(sid, snap, state)


def _handler(event: str):
    """Register a handler that turns ChatError/unexpected errors into `bargain:error`."""
    def wrap(fn):
        async def handler(sid, data=None):
            session_slug = (data or {}).get("sessionId") if isinstance(data, dict) else None
            try:
                await fn(sid, data if isinstance(data, dict) else {})
            except ChatError as exc:
                await _error(sid, str(exc), session_slug)
            except Exception:
                logger.exception("Socket.IO %s failed", event)
                await _error(sid, f"Failed to handle {event}", session_slug)
        sio.on(event, handler)
        return fn
    return wrap


@_handler("bargain:start")
async def on_start(sid, data):
    payload = await _db(
        _start, _str(data, "storeSlug"), _str(data, "productId"),
        _str(data, "variantId", required=False), _str(data, "customerId", required=False),
    )
    await sio.enter_room(sid, payload["sessionId"])
    await sio.emit("bargain:session_started", payload, to=sid)


@_handler("bargain:resume")
async def on_resume(sid, data):
    store_slug, session_slug = _str(data, "storeSlug"), _str(data, "sessionId")
    snap = await _db(_snapshot, session_slug)
    if snap.store_slug != store_slug:
        raise ChatError("Session not found")
    await sio.enter_room(sid, session_slug)
    payload = {
        "sessionId": session_slug,
        "messages": snap.messages,
        "status": snap.state.status,
        "currentOffer": snap.state.current_offer,
    }
    if snap.state.status == AGREED:
        payload["finalPrice"] = snap.state.final_price
    await sio.emit("bargain:session_state", payload, to=sid)


@_handler("bargain:message")
async def on_message(sid, data):
    session_slug = _str(data, "sessionId")
    message = _str(data, "message")[:MAX_MESSAGE_LENGTH]
    async with _lock(session_slug):
        snap = await _db(_snapshot, session_slug)
        if not snap.state.is_open:
            raise ChatError("This negotiation has ended.")
        user_chat = negotiation.chat("user", message)
        await sio.emit("bargain:message_received", {
            "sessionId": session_slug, "message": message, "timestamp": user_chat["timestamp"],
        }, to=sid)
        await sio.emit("bargain:typing", {"sessionId": session_slug, "typing": True}, to=sid)

        async def on_chunk(chunk: str):
            await sio.emit("bargain:ai_chunk", {"sessionId": session_slug, "chunk": chunk}, to=sid)

        try:
            result = await engine.run_turn(snap.state, snap.product, message, snap.history, on_chunk=on_chunk)
            await _db(_save, session_slug, result.state, "message", user_chat, negotiation.chat("assistant", result.reply))
        finally:
            await sio.emit("bargain:typing", {"sessionId": session_slug, "typing": False}, to=sid)
        await _complete(sid, snap, result.state, result.reply)


async def _button(sid, data, action, event: str):
    session_slug = _str(data, "sessionId")
    async with _lock(session_slug):
        snap = await _db(_snapshot, session_slug)
        try:
            result = action(snap.state, snap.product)
        except engine.NegotiationClosed:
            raise ChatError("This negotiation has ended.")
        except engine.NoPendingDeal:
            raise ChatError("No deal pending confirmation")
        await _db(_save, session_slug, result.state, event, negotiation.chat("assistant", result.reply))
        await sio.emit("bargain:ai_chunk", {"sessionId": session_slug, "chunk": result.reply}, to=sid)
        await _complete(sid, snap, result.state, result.reply)


@_handler("bargain:confirm_deal")
async def on_confirm_deal(sid, data):
    await _button(sid, data, engine.confirm_deal, "confirm_deal")


@_handler("bargain:reject_deal")
async def on_reject_deal(sid, data):
    await _button(sid, data, engine.reject_deal, "reject_deal")


@_handler("bargain:cancel")
async def on_cancel(sid, data):
    session_slug = _str(data, "sessionId")
    async with _lock(session_slug):
        snap = await _db(_snapshot, session_slug)
        state = engine.cancel(snap.state)
        await _db(_save, session_slug, state, "cancel")
        await sio.emit("bargain:session_ended", _ended_payload(session_slug, state), to=sid)
    await sio.leave_room(sid, session_slug)
