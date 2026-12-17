"""Glue between Shola sessions and the negotiation engine. Used by the REST flow and Socket.IO.

The negotiation state lives on the session row (negotiation_status, current_offer, ..., final_price).
`chats` keeps the conversation in the shape the old widget reads: it skips the first three entries
(`chats.slice(3)`), so every session starts with a three-entry preamble that is never shown, followed
by Shola's welcome message.
"""
import asyncio
import functools
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import List, Optional

import anyio.from_thread
from anyio import NoEventLoopError
from sqlalchemy.orm.attributes import flag_modified

from negotiator import prompt as prompts
from negotiator.prompt import default_currency
from negotiator.state import (
    AGREED,
    CANCELLED,
    FAILED,
    NEGOTIATING,
    TERMINAL_STATUSES,
    Analysis,
    NegotiationState,
    Product,
)

HIDDEN_PREFIX = 3  # chats[0:3] are hidden (the old widget renders chats.slice(3))
TURN_LOG_LIMIT = 100


def now_iso() -> str:
    return (
        datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    )


def chat(role: str, content: str, timestamp: Optional[str] = None) -> dict:
    return {"role": role, "content": content, "timestamp": timestamp or now_iso()}


def product_for(session) -> Product:
    item = session.item or {}
    store = session.store
    list_price = float(item.get("retail_price") or 0)
    minimum = item.get("minimum_price")
    return Product(
        id=session.product_id,
        variant_id=session.variant_id,
        title=item.get("item_name") or "this product",
        url=item.get("item_url"),
        list_price=list_price,
        minimum_price=float(minimum) if minimum is not None else list_price,
        currency=(store.currency if store else None) or default_currency(),
        money_format=store.money_format if store else None,
    )


def initial_chats(product: Product) -> List[dict]:
    """Hidden preamble (no prices) + the welcome message."""
    ts = now_iso()
    return [
        chat(
            "system",
            f"Shola negotiates the price of {product.title}. "
            "Prices are decided by Shola's pricing strategy, not by the language model.",
            ts,
        ),
        chat(
            "user",
            f"I'm interested in the {product.title}. Can we discuss the price?",
            ts,
        ),
        chat("assistant", "Of course! Let's find a price that works for you.", ts),
        chat("assistant", prompts.welcome_message(product), ts),
    ]


def initial_columns(product: Product) -> dict:
    state = NegotiationState.start(product.list_price, product.minimum_price)
    return {
        "product_id": product.id,
        "variant_id": product.variant_id,
        "negotiation_status": state.status,
        "current_offer": state.current_offer,
        "negotiation_round": 0,
        "negotiation": {"analysis": None, "log": []},
    }


def load_state(session) -> NegotiationState:
    product = product_for(session)
    if session.negotiation_status is None:
        # Session created before the engine (old prompt flow): start from the list price.
        state = NegotiationState.start(product.list_price, product.minimum_price)
        if session.truce and session.truce > 0:
            state.status, state.final_price, state.current_offer = (
                AGREED,
                session.truce,
                session.truce,
            )
        return state
    raw_analysis = (session.negotiation or {}).get("analysis")
    return NegotiationState(
        list_price=product.list_price,
        minimum_price=min(product.minimum_price, product.list_price),
        current_offer=session.current_offer
        if session.current_offer is not None
        else product.list_price,
        previous_offer=session.previous_offer,
        last_customer_offer=session.last_customer_offer,
        round=session.negotiation_round or 0,
        status=session.negotiation_status,
        final_price=session.final_price,
        analysis=Analysis.from_raw(raw_analysis) if raw_analysis else Analysis(),
    )


def apply_state(session, state: NegotiationState, event: Optional[str] = None) -> None:
    """Write the state to the session row (caller commits)."""
    session.negotiation_status = state.status
    session.current_offer = state.current_offer
    session.previous_offer = state.previous_offer
    session.last_customer_offer = state.last_customer_offer
    session.negotiation_round = state.round
    session.final_price = state.final_price
    if state.status == AGREED and state.final_price:
        # Checkout reads the agreed price from `truce`; the old widget treats truce > 0 as "deal done".
        session.truce = state.final_price
    if state.status in TERMINAL_STATUSES and session.completed_at is None:
        session.completed_at = datetime.now(timezone.utc)
    if state.status in (FAILED, CANCELLED):
        session.active = False

    data = dict(session.negotiation or {})
    log = list(data.get("log") or [])
    if event:
        log.append(
            {
                "at": now_iso(),
                "event": event,
                "round": state.round,
                "status": state.status,
                "offer": state.current_offer,
                "analysis": state.analysis.to_dict() if event == "message" else None,
            }
        )
    data["analysis"] = state.analysis.to_dict()
    data["log"] = log[-TURN_LOG_LIMIT:]
    session.negotiation = data
    flag_modified(session, "negotiation")


def append_chats(session, *messages: dict) -> None:
    session.chats = list(session.chats or []) + list(messages)
    flag_modified(session, "chats")


def visible_messages(session) -> List[dict]:
    """The conversation as the shopper sees it: [{role, content, timestamp}]."""
    out = []
    for entry in (session.chats or [])[HIDDEN_PREFIX:]:
        if entry.get("role") in ("user", "assistant"):
            out.append(
                {
                    "role": entry["role"],
                    "content": entry.get("content", ""),
                    "timestamp": entry.get("timestamp"),
                }
            )
    return out


def llm_history(session) -> List[dict]:
    return [
        {"role": m["role"], "content": m["content"]} for m in visible_messages(session)
    ]


@dataclass
class Snapshot:
    """Everything a turn needs, read from the DB so the LLM call runs without a DB session open."""

    session_slug: str
    store_slug: str
    product: Product
    state: NegotiationState
    history: List[dict]
    messages: List[dict]


def snapshot(session) -> Snapshot:
    return Snapshot(
        session_slug=session.slug,
        store_slug=session.store.slug if session.store else "",
        product=product_for(session),
        state=load_state(session),
        history=llm_history(session),
        messages=visible_messages(session),
    )


def run_async(fn, *args, **kwargs):
    """Run a coroutine function from sync code (REST handlers run in AnyIO worker threads)."""
    call = functools.partial(fn, *args, **kwargs)
    try:
        return anyio.from_thread.run(call)
    except NoEventLoopError:  # not in an AnyIO worker thread (scripts)
        return asyncio.run(call())


__all__ = [
    "NEGOTIATING",
    "HIDDEN_PREFIX",
    "Snapshot",
    "snapshot",
    "load_state",
    "apply_state",
    "append_chats",
    "initial_chats",
    "initial_columns",
    "product_for",
    "visible_messages",
    "llm_history",
    "chat",
    "now_iso",
    "run_async",
]
