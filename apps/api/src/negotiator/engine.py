"""The negotiation turn: analysis -> strategy -> response.

A port of Shola's LangGraph graph (api.getshola.com src/bargain/graph). The graph there is a straight
line (START -> analyze_customer_message -> determine_strategy -> generate_response; its conditional
edge points at "__wait__", which is not a node, so every turn simply ends), and its state was kept in
Redis between turns. Here the same three nodes run in sequence and the state is kept on the Bargain
session row, so no graph runtime or checkpointer is needed.

- analysis_node: LLM, structured output (intent, sentiment, priceRequested). Falls back to keyword
  analysis if the LLM call fails.
- strategy_node: deterministic code (negotiator/strategy.py). The only place prices are decided.
- response_node: LLM phrases the reply around the decided price, streamed through PriceGuard so it can
  never state another price. Confirmation/closing messages are fixed text, as in Shola.
"""
import logging
from dataclasses import dataclass, field
from typing import Awaitable, Callable, List, Optional

from negotiator import prompt as prompts
from negotiator.llm import NegotiatorLLM, ReplyRequest, get_llm, keyword_analysis
from negotiator.price_guard import PriceGuard
from negotiator.state import (
    AGREED,
    CANCELLED,
    DEAL_REJECTED,
    FAILED,
    NEGOTIATING,
    PENDING_CONFIRMATION,
    Analysis,
    NegotiationState,
    Product,
)
from negotiator.strategy import DEFAULT_CONFIG, StrategyConfig, decide

logger = logging.getLogger(__name__)

ChunkCallback = Callable[[str], Awaitable[None]]
HISTORY_LIMIT = 20  # messages of context sent to the reply model


class NegotiationClosed(Exception):
    """The negotiation already ended (agreed, failed or cancelled)."""


class NoPendingDeal(Exception):
    """confirm/reject without an offer waiting for confirmation."""


@dataclass
class TurnResult:
    state: NegotiationState
    reply: str
    analysis: Optional[Analysis] = None
    price_violations: List[float] = field(default_factory=list)


async def _emit(on_chunk: Optional[ChunkCallback], text: str) -> None:
    if on_chunk and text:
        await on_chunk(text)


async def analysis_node(llm: NegotiatorLLM, message: str, last_ai_message: Optional[str]) -> Analysis:
    try:
        return await llm.analyze(message, last_ai_message)
    except Exception:  # LLM down, bad key, unparsable output: keep negotiating on keywords
        logger.exception("Analysis LLM call failed; using keyword analysis")
        return keyword_analysis(message)


def strategy_node(state: NegotiationState, analysis: Analysis, config: StrategyConfig = DEFAULT_CONFIG) -> None:
    """Apply the analysis and the strategy to `state` (in place)."""
    state.analysis = analysis
    state.round += 1
    if analysis.price_requested is not None:
        state.last_customer_offer = analysis.price_requested

    price = analysis.price_requested
    if state.status == PENDING_CONFIRMATION and analysis.intent == "accept" and (
        price is None or price >= state.current_offer
    ):
        # A typed "yes" to the pending offer confirms it (the REST widget has no Deal button).
        state.previous_offer = state.current_offer
        state.status = AGREED
        state.final_price = state.current_offer
        return

    decision = decide(state, analysis, config)
    state.previous_offer = decision.previous_offer
    state.current_offer = decision.price
    state.status = decision.status


async def response_node(
    llm: NegotiatorLLM,
    state: NegotiationState,
    product: Product,
    history: List[dict],
    on_chunk: Optional[ChunkCallback] = None,
) -> tuple:
    """(reply text, price violations that were repaired)."""
    fixed = {
        PENDING_CONFIRMATION: lambda: prompts.pending_confirmation_message(product, state.current_offer),
        AGREED: lambda: prompts.agreed_message(product, state.final_price or state.current_offer),
        FAILED: lambda: prompts.FAILED_MESSAGE,
        DEAL_REJECTED: lambda: prompts.DEAL_REJECTED_MESSAGE,
    }.get(state.status)
    if fixed:
        text = fixed()
        await _emit(on_chunk, text)
        return text, []

    price_changed = state.previous_offer is not None and state.current_offer < state.previous_offer
    request = ReplyRequest(
        system_prompt=prompts.negotiation_system_prompt(
            product,
            current_offer=state.current_offer,
            previous_offer=state.previous_offer,
            last_customer_offer=state.last_customer_offer,
            negotiation_round=state.round,
            user_sentiment=state.analysis.sentiment,
            user_intent=state.analysis.intent,
            is_final_offer=state.current_offer <= state.minimum_price,
        ),
        history=history[-HISTORY_LIMIT:],
        offer_text=prompts.price(product, state.current_offer),
        price_changed=price_changed,
        product_title=product.title,
    )
    saving = round(state.list_price - state.current_offer, 2) if state.current_offer < state.list_price else None
    guard = PriceGuard(
        current_offer=state.current_offer,
        allowed=[state.list_price, state.previous_offer, state.last_customer_offer, saving],
        floor=state.minimum_price,
        list_price=state.list_price,
        markers=prompts.currency_markers(product),
        reminder=prompts.offer_reminder(product, state.current_offer),
    )
    try:
        async for chunk in llm.stream_reply(request):
            await _emit(on_chunk, guard.feed(chunk))
    except Exception:
        logger.exception("Reply LLM call failed")
        if not guard.text.strip():
            guard = PriceGuard(
                current_offer=state.current_offer, allowed=[], floor=state.minimum_price,
                list_price=state.list_price, markers=prompts.currency_markers(product),
            )
            await _emit(on_chunk, guard.feed(prompts.fallback_reply(product, state.current_offer, price_changed)))
    await _emit(on_chunk, guard.finish())
    if guard.violations:
        logger.warning("Reply stated price(s) %s; replaced with the offer %s", guard.violations, state.current_offer)
    return guard.text.strip(), guard.violations


async def run_turn(
    state: NegotiationState,
    product: Product,
    message: str,
    history: List[dict],
    on_chunk: Optional[ChunkCallback] = None,
    llm: Optional[NegotiatorLLM] = None,
    config: StrategyConfig = DEFAULT_CONFIG,
) -> TurnResult:
    """One shopper message. `history` is the visible conversation before it (role/content dicts).

    Mutates and returns `state`.
    """
    if not state.is_open:
        raise NegotiationClosed(state.status)
    llm = llm or get_llm()
    last_ai = next((m["content"] for m in reversed(history) if m["role"] == "assistant"), None)

    analysis = await analysis_node(llm, message, last_ai)
    strategy_node(state, analysis, config)
    reply, violations = await response_node(
        llm, state, product, history + [{"role": "user", "content": message}], on_chunk
    )
    return TurnResult(state=state, reply=reply, analysis=analysis, price_violations=violations)


def confirm_deal(state: NegotiationState, product: Product) -> TurnResult:
    """The shopper pressed "Deal" on the pending offer."""
    if not state.is_open:
        raise NegotiationClosed(state.status)
    if state.status != PENDING_CONFIRMATION:
        raise NoPendingDeal(state.status)
    state.status = AGREED
    state.final_price = state.current_offer
    return TurnResult(state=state, reply=prompts.agreed_message(product, state.final_price))


def reject_deal(state: NegotiationState, product: Product) -> TurnResult:
    """The shopper pressed "No deal" on the pending offer but keeps negotiating."""
    if not state.is_open:
        raise NegotiationClosed(state.status)
    if state.status != PENDING_CONFIRMATION:
        raise NoPendingDeal(state.status)
    state.status = DEAL_REJECTED
    return TurnResult(state=state, reply=prompts.REJECT_BUTTON_MESSAGE)


def cancel(state: NegotiationState) -> NegotiationState:
    """The shopper ended the negotiation. Ended negotiations keep their status."""
    if state.is_open:
        state.status = CANCELLED
    return state


__all__ = [
    "NegotiationClosed", "NoPendingDeal", "TurnResult", "analysis_node", "strategy_node", "response_node",
    "run_turn", "confirm_deal", "reject_deal", "cancel", "NEGOTIATING",
]
