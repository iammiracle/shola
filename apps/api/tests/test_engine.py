"""Engine turns with a stub LLM: prices come from code, never from the LLM's text."""
import asyncio

import pytest

from negotiator import engine
from negotiator.llm import FakeNegotiatorLLM, keyword_analysis
from negotiator.state import (
    AGREED, CANCELLED, DEAL_REJECTED, FAILED, NEGOTIATING, PENDING_CONFIRMATION, Analysis, NegotiationState, Product,
)

PRODUCT = Product(id="p1", title="Trail Shoe", list_price=100.0, minimum_price=80.0, currency="USD", money_format="${{amount}}")


class StubLLM:
    """Analysis and reply text are scripted; the reply deliberately states whatever price it was given."""

    name = "stub"

    def __init__(self, analysis: Analysis, reply: str):
        self.analysis = analysis
        self.reply = reply
        self.requests = []

    async def analyze(self, customer_message, last_ai_message):
        return self.analysis

    async def stream_reply(self, request):
        self.requests.append(request)
        for i in range(0, len(self.reply), 4):
            yield self.reply[i:i + 4]


class BrokenLLM:
    name = "broken"

    async def analyze(self, *_):
        raise RuntimeError("provider down")

    async def stream_reply(self, request):
        raise RuntimeError("provider down")
        yield ""  # pragma: no cover


def turn(state, message, llm, history=None):
    chunks = []

    async def on_chunk(c):
        chunks.append(c)

    result = asyncio.run(engine.run_turn(state, PRODUCT, message, history or [], on_chunk=on_chunk, llm=llm))
    return result, "".join(chunks)


def test_price_comes_from_strategy_and_wrong_price_is_corrected():
    state = NegotiationState.start(100, 80)
    llm = StubLLM(Analysis(intent="negotiate", price_requested=82), "Tell you what, I can do $85 for you. Deal?")
    result, streamed = turn(state, "How about 82?", llm)

    assert state.round == 1 and state.last_customer_offer == 82
    assert state.current_offer == 94.6            # strategy: 100 - 0.3 * (100 - 82)
    assert state.status == NEGOTIATING
    assert result.reply == "Tell you what, I can do $94.60 for you. Deal?"
    assert streamed == result.reply                # the shopper never saw $85
    assert result.price_violations == [85.0]
    # The reply model was told the code-decided price, and never the floor.
    prompt = llm.requests[0].system_prompt
    assert "$94.60" in prompt and "$80" not in prompt


def test_reply_without_price_gets_the_offer_appended():
    state = NegotiationState.start(100, 80)
    llm = StubLLM(Analysis(intent="inquire"), "It's a great shoe for long runs. What do you think?")
    result, streamed = turn(state, "Is it comfortable?", llm)
    assert result.reply.endswith("My current offer is $100.00.")
    assert streamed == result.reply and state.current_offer == 100


def test_pending_confirmation_then_typed_accept_agrees():
    state = NegotiationState.start(100, 80)
    state.current_offer, state.round = 92.0, 3
    result, _ = turn(state, "92 works", StubLLM(Analysis(intent="negotiate", price_requested=92), "unused"))
    assert state.status == PENDING_CONFIRMATION and state.current_offer == 92.0
    assert result.reply == "Great! I think we have a deal at $92.00. Are you ready to proceed with this price?"

    result, _ = turn(state, "yes!", StubLLM(Analysis(intent="accept"), "unused"))
    assert state.status == AGREED and state.final_price == 92.0
    with pytest.raises(engine.NegotiationClosed):
        turn(state, "can I get it cheaper?", StubLLM(Analysis(intent="negotiate", price_requested=50), "x"))


def test_buttons_confirm_reject_cancel():
    product = PRODUCT
    state = NegotiationState.start(100, 80)
    with pytest.raises(engine.NoPendingDeal):
        engine.confirm_deal(state, product)
    state.status, state.current_offer = PENDING_CONFIRMATION, 90.0
    assert engine.reject_deal(state, product).state.status == DEAL_REJECTED

    # deal_rejected stays open: the shopper can make another offer
    turn(state, "ok 90 then", StubLLM(Analysis(intent="accept"), "unused"))
    assert state.status == PENDING_CONFIRMATION
    r = engine.confirm_deal(state, product)
    assert (r.state.status, r.state.final_price) == (AGREED, 90.0)
    assert engine.cancel(state).status == AGREED  # ended negotiations keep their status

    other = NegotiationState.start(100, 80)
    assert engine.cancel(other).status == CANCELLED


def test_reject_negotiation_fails():
    state = NegotiationState.start(100, 80)
    result, _ = turn(state, "no thanks, not interested", StubLLM(Analysis(intent="reject_negotiation"), "unused"))
    assert state.status == FAILED and "Thanks for considering" in result.reply


def test_llm_outage_falls_back_without_breaking_prices():
    state = NegotiationState.start(100, 80)
    result, streamed = turn(state, "would you take 82?", BrokenLLM())
    assert state.current_offer == 94.6  # keyword analysis found 82
    assert "$94.60" in result.reply and streamed == result.reply


def test_fake_provider_full_negotiation():
    llm = FakeNegotiatorLLM()
    state = NegotiationState.start(100, 80)
    history = []
    for message in ["Hi, can you do 70?", "80 is my max", "ok 85 then"]:
        result, _ = turn(state, message, llm, history)
        history += [{"role": "user", "content": message}, {"role": "assistant", "content": result.reply}]
        assert 80 <= state.current_offer <= 100
    assert state.status in (NEGOTIATING, PENDING_CONFIRMATION)


@pytest.mark.parametrize("message, intent, price", [
    ("How about $235?", "negotiate", 235.0),
    ("Deal!", "accept", None),
    ("Okay, I'll take it for 240.", "accept", 240.0),
    ("no thanks, not interested", "reject_negotiation", None),
    ("That's too expensive", "reject_offer", None),
    ("What material is it?", "inquire", None),
])
def test_keyword_analysis(message, intent, price):
    got = keyword_analysis(message)
    assert (got.intent, got.price_requested) == (intent, price)
