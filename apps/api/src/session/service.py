# Fastapi imports
import re
import logging
import time
from datetime import datetime, timezone
import socket
from fastapi import HTTPException, status, WebSocket
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm.attributes import flag_modified

# application imports
from utils.slugger import slug_gen
from negotiator import engine
from negotiator.prompt import PROMPT_VERSION
from negotiator.state import AGREED
from session import negotiation
from auth.actions import user_action
from session import schemas
from store.models import Store, StoreMember
from session.models import RuleSession
from session.actions import session_action
from observability.turns import record_turn
from rule.actions import rule_action
from store.actions import store_action, store_member_action


class SessionService:
    def __init__(self, db):
        # intializing repository
        self.db = db
        self.session_action = session_action(self.db)
        self.store_action = store_action(self.db)
        self.rule_action = rule_action(self.db)

    def orm_call(self, session: RuleSession):
        _session = session.__dict__
        _session["rule"] = session.rule
        _session["store"] = session.store
        _session["currency"] = session.currency
        return _session

    def get_checkout_session(self, store_slug: str, session_slug: str) -> RuleSession:
        """The session to check out: it must exist in this store and have an agreed deal.

        Unlike `get_session`, a session that already has a checkout is returned (it is inactive by then),
        so the checkout endpoint can hand back the same checkout instead of failing.
        """
        store = self.store_action.get_store(store_slug)
        session = self.session_action.get_session(session_slug, store.id)
        if not session:
            raise HTTPException(
                detail="Session does not exist", status_code=status.HTTP_404_NOT_FOUND
            )
        if session.discount_code and session.checkout_url:
            return session
        if not session.active:
            raise HTTPException(
                detail="Session is not active and cannot be used",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        if (
            not (session.truce and session.truce > 0)
            or negotiation.load_state(session).status != AGREED
        ):
            raise HTTPException(
                detail="No agreed deal for this session",
                status_code=status.HTTP_409_CONFLICT,
            )
        return session

    def check_store_exists(self, store_slug):
        store = self.store_action.get_store(store_slug)
        if not store:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_404_NOT_FOUND
            )
        return store

    def check_rule_exists(self, rule_slug, store_id):
        rule = self.rule_action.get_rule(rule_slug, store_id)
        if not rule:
            raise HTTPException(
                detail="Rule does not exist in this store",
                status_code=status.HTTP_409_CONFLICT,
            )
        if rule and not rule.active:
            raise HTTPException(
                detail="Rule is not acitve", status_code=status.HTTP_200_OK
            )
        return rule

    def calculate_item_details(self, rule, product_id, variant_id):
        rule_float_threshold = round(int(rule.threshold) / 100, 2)
        item_details = {}
        variant_id = None if variant_id in (None, "") else str(variant_id)
        for item in rule.items or []:
            if str(item.get("product_id")) != str(product_id):
                continue
            if variant_id is not None and str(item.get("variant_id")) != variant_id:
                continue
            item_details = {
                "item_name": item["name"],
                "item_url": item.get("url"),
                "retail_price": round(item["price"], 2),
                "minimum_price": round(
                    item["price"] - (item["price"] * rule_float_threshold), 2
                ),
            }
            break
        return item_details

    def create_session(
        self,
        store_slug: str,
        rule_slug: str,
        product_id: str,
        variant_id: str,
        customer_id: str = None,
    ) -> schemas.MessageSessionResp:
        store = self.check_store_exists(store_slug)
        rule = self.check_rule_exists(rule_slug, store.id)
        session = self._create_session(store, rule, product_id, variant_id, customer_id)
        return {
            "message": "Session Created Successfully",
            "data": session,
            "status": status.HTTP_201_CREATED,
        }

    def _create_session(
        self, store, rule, product_id, variant_id, customer_id=None
    ) -> RuleSession:
        item_details = self.calculate_item_details(rule, product_id, variant_id)
        if not item_details:
            raise HTTPException(
                detail="Item not found in rule", status_code=status.HTTP_404_NOT_FOUND
            )
        if not variant_id:
            # No variant given (generic embed): use the first rule item for the product,
            # the same way find_rule_item does for the Socket.IO flow.
            variant_id = next(
                (
                    item.get("variant_id")
                    for item in rule.items or []
                    if str(item.get("product_id")) == str(product_id)
                ),
                None,
            )

        session_dict = {
            "rule_id": rule.id,
            "slug": slug_gen()[:14],
            "truce": 0,
            "store_id": store.id,
            "item": item_details,
            "active": True,
            "customer_id": customer_id,
        }
        session = RuleSession(**session_dict)
        session.store = store
        session.product_id = None if product_id is None else str(product_id)
        session.variant_id = None if variant_id in (None, "") else str(variant_id)
        product = negotiation.product_for(session)
        session.chats = negotiation.initial_chats(product)
        for key, value in negotiation.initial_columns(product).items():
            setattr(session, key, value)
        return self.session_action.create_session_obj(session)

    def start_session_for_product(
        self,
        store_slug: str,
        product_id: str,
        variant_id: str = None,
        customer_id: str = None,
    ) -> RuleSession:
        """Create a session for the store's newest active rule that covers this product (Socket.IO start)."""
        store = self.store_action.get_inactive_store(store_slug)
        if not store:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_404_NOT_FOUND
            )
        if not store.active:
            raise HTTPException(
                detail="Store Subscription is not Activated",
                status_code=status.HTTP_402_PAYMENT_REQUIRED,
            )
        match = self.rule_action.find_rule_item(store.id, product_id, variant_id)
        if not match:
            raise HTTPException(
                detail="This product is not available for bargaining",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        rule, item = match
        return self._create_session(
            store, rule, item.get("product_id"), item.get("variant_id"), customer_id
        )

    # def update_session(
    #     self, slug: str, session_slug: str, update_session: schemas.SessionUpdate
    # ) -> schemas.MessageSessionResp:
    #     # check store
    #     store = self.store_action.get_store(slug)
    #     if not store:
    #         raise HTTPException(
    #             detail="Store does not exists",
    #             status_code=status.HTTP_404_NOT_FOUND,
    #         )

    #     session = self.session_action.get_session(session_slug, store.id)
    #     if not session:
    #         raise HTTPException(
    #             detail="Session does not exists",
    #             status_code=status.HTTP_404_NOT_FOUND,
    #         )

    #     # update session
    #     session_update_ = update_session.dict(exclude={'chats'}, exclude_unset=True)

    #     # update store
    #     for key, value in session_update_.items():
    #         setattr(session, key, value)

    #     if update_session.chats:
    #         chat_serialized = [{ **chat.dict() } for chat in update_session.chats]

    #         if session.chats is None:
    #             session.chats = []
    #         session.chats.extend(chat_serialized)

    #         flag_modified(session, "chats")

    #     # if update_session.chats:
    #         # chat_serialized = [
    #         #     {**chat.dict(), 'timestamp': datetime.now(timezone.utc).isoformat(timespec='seconds').replace('+00:00', 'Z')}
    #         #     for chat in update_session.chats
    #         # ]

    #         # if session.chats is None:
    #         #     session.chats = []
    #         # session.chats.extend(chat_serialized)

    #         # flag_modified(session, "chats")

    #     session = self.session_action.update_session(session)

    #     # orm call
    #     _session = self.orm_call(session)
    #     resp = {
    #         "message": "Session Updated Successfully",
    #         "data": _session,
    #         "status": status.HTTP_200_OK,
    #     }
    #     return resp

    def process_chats_and_truce(self, session, chats):
        """Run each shopper message through the negotiation engine (no streaming).

        The engine decides the price and the status; `truce` is set from the agreed price, not parsed
        from the reply text.
        """
        state = negotiation.load_state(session)
        product = negotiation.product_for(session)
        for chat in chats:
            if chat.role != "user":
                continue
            if not state.is_open:
                break
            history = negotiation.llm_history(session)
            before_status, before_offer = state.status, state.current_offer
            started = time.perf_counter()
            try:
                result = negotiation.run_async(
                    engine.run_turn, state, product, chat.content, history
                )
            except Exception as exc:
                record_turn(
                    self.db,
                    session,
                    event="message",
                    state=state,
                    product=product,
                    state_before_status=before_status,
                    state_before_offer=before_offer,
                    message=chat.content,
                    error=f"{type(exc).__name__}: {exc}",
                    latency_ms=round((time.perf_counter() - started) * 1000, 2),
                )
                self.db.commit()
                raise
            negotiation.append_chats(
                session,
                negotiation.chat("user", chat.content),
                negotiation.chat("assistant", result.reply),
            )
            negotiation.apply_state(session, result.state, event="message")
            record_turn(
                self.db,
                session,
                event="message",
                state=result.state,
                product=product,
                state_before_status=before_status,
                state_before_offer=before_offer,
                message=chat.content,
                reply=result.reply,
                analysis=result.analysis.to_dict() if result.analysis else None,
                price_violations=result.price_violations,
                model=result.model,
                prompt_version=PROMPT_VERSION,
                latency_ms=result.latency_ms,
                analysis_latency_ms=result.analysis_latency_ms,
                reply_latency_ms=result.reply_latency_ms,
                analysis_input_tokens=result.analysis_input_tokens,
                analysis_output_tokens=result.analysis_output_tokens,
                reply_input_tokens=result.reply_input_tokens,
                reply_output_tokens=result.reply_output_tokens,
            )
        logging.info(
            f"Session {session.slug}: status={state.status} offer={state.current_offer} truce={session.truce}"
        )

    def update_chat_session(
        self, slug: str, session_slug: str, update_session: schemas.SessionUpdate
    ):
        # check store
        store = self.store_action.get_store(slug)
        if not store:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_404_NOT_FOUND
            )

        # check session
        session = self.session_action.get_session(session_slug, store.id)
        if not session:
            raise HTTPException(
                detail="Session does not exist", status_code=status.HTTP_404_NOT_FOUND
            )

        if session.discount_code is not None or not session.active:
            raise HTTPException(
                detail="Session is closed and inactive",
                status_code=status.HTTP_403_FORBIDDEN,
            )
        if update_session.chats and not negotiation.load_state(session).is_open:
            raise HTTPException(
                detail="This negotiation has ended",
                status_code=status.HTTP_403_FORBIDDEN,
            )

        # update session excluding chats
        session_update_ = update_session.model_dump(
            exclude={"chats"}, exclude_unset=True
        )
        for key, value in session_update_.items():
            setattr(session, key, value)

        # process chats and truce
        if update_session.chats:
            self.process_chats_and_truce(session, update_session.chats)

        # update session in database
        session = self.session_action.update_session(session)

        # orm call
        _session = self.orm_call(session)
        return {
            "message": "Session Updated Successfully",
            "data": _session,
            "status": status.HTTP_200_OK,
        }

    def update_session_discount_code(
        self,
        slug: str,
        session_slug: str,
        update_session: schemas.SessionUpdateDiscountCode,
    ):
        # check store
        store = self.store_action.get_store(slug)
        if not store:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_404_NOT_FOUND
            )

        # check session
        session = self.session_action.get_session(session_slug, store.id)
        print("session", session)
        if not session:
            raise HTTPException(
                detail="Session does not exist", status_code=status.HTTP_404_NOT_FOUND
            )

        # update session excluding chats
        session_update_ = update_session.model_dump(
            exclude={"chats"}, exclude_unset=True
        )
        for key, value in session_update_.items():
            setattr(session, key, value)

        # update session in database
        session = self.session_action.update_session(session)

        # # orm call
        self.orm_call(session)
        # return {
        #     "message": "Session Updated Successfully",
        #     "data": _session,
        #     "status": status.HTTP_200_OK,
        # }

    def get_sessions(self, store_slug: str) -> schemas.MessageListSessionResp:
        store_check = self.store_action.get_store(store_slug)
        if not store_check:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_409_CONFLICT
            )

        # all stores a user belongs too
        store_sessions, _ = self.session_action.store_session_count_data(store_check.id)

        # ORM call
        sessions = []
        for store_session in store_sessions:
            sessions.append(self.orm_call(store_session))

        resp = {
            "message": "Store Sessions Retrieved Successfully",
            "data": sessions,
            "status": status.HTTP_200_OK,
        }
        return resp

    def get_session(self, slug: str, session_slug: str) -> schemas.MessageSessionResp:
        # chek for store
        store = self.store_action.get_store(slug)
        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        session = self.session_action.get_session(session_slug, store.id)
        if not session:
            raise HTTPException(
                detail="Session does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        print("active session", session.active)

        if session and not session.active:
            raise HTTPException(
                detail="Session is not active and cannot be used",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        # orm call
        _session = self.orm_call(session)
        resp = {
            "message": "Session Returned",
            "data": _session,
            "status": status.HTTP_200_OK,
        }
        return resp


session_service = SessionService
