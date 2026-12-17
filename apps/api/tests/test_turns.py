"""The turns table records one trace per shopper turn; logging never fails the conversation."""
from negotiator.state import NegotiationState, Product
from observability.cost import estimate_cost_usd
from observability.models import Turn
from observability.turns import record_turn


class StubDB:
    def __init__(self):
        self.added = []

    def add(self, obj):
        self.added.append(obj)


class FakeSession:
    id = 7
    slug = "sess-1"
    store_id = 3
    negotiation = {"analysis": None, "log": []}


PRODUCT = Product(
    id="p1", title="Trail Shoe", list_price=100.0, minimum_price=80.0, currency="USD"
)


def test_record_turn_sets_fields_and_increments_turn_index():
    db = StubDB()
    session = FakeSession()
    state = NegotiationState.start(100, 80)
    state.round = 2
    state.status = "negotiating"
    state.current_offer = 94.6
    state.previous_offer = 100.0
    state.last_customer_offer = 82.0

    record_turn(
        db,
        session,
        event="message",
        state=state,
        product=PRODUCT,
        state_before_status="negotiating",
        state_before_offer=100.0,
        message="Would you take $82?",
        reply="I can come down to $94.60.",
        analysis={"intent": "negotiate", "price_requested": 82, "sentiment": "neutral"},
        price_violations=[],
        model="openai/gpt-4.1-mini",
        prompt_version="2026-12-16.1",
        latency_ms=800.0,
        analysis_latency_ms=300.0,
        reply_latency_ms=500.0,
    )
    record_turn(
        db, session, event="message", state=state, product=PRODUCT, message="next"
    )

    assert len(db.added) == 2 and all(isinstance(t, Turn) for t in db.added)
    first = db.added[0]
    assert first.turn_index == 1 and db.added[1].turn_index == 2
    assert (
        first.session_id == 7 and first.session_slug == "sess-1" and first.store_id == 3
    )
    assert first.offer_before == 100.0 and first.offer_after == 94.6
    assert first.in_bounds is True
    assert first.analysis["intent"] == "negotiate"
    assert first.price_violations == [] and first.model == "openai/gpt-4.1-mini"
    assert first.product_title == "Trail Shoe" and first.list_price == 100.0
    assert session.negotiation["turn_count"] == 2


def test_record_turn_swallows_errors():
    class BrokenDB:
        def add(self, obj):
            raise RuntimeError("db down")

    session = FakeSession()
    state = NegotiationState.start(100, 80)
    assert record_turn(BrokenDB(), session, event="message", state=state) is None


def test_turn_cost_is_estimated_from_tokens():
    db = StubDB()
    session = FakeSession()
    state = NegotiationState.start(100, 80)
    record_turn(
        db,
        session,
        event="message",
        state=state,
        product=PRODUCT,
        model="openai/gpt-4.1-mini",
        analysis_input_tokens=1000,
        analysis_output_tokens=20,
        reply_input_tokens=500,
        reply_output_tokens=30,
    )
    turn = db.added[0]
    assert turn.analysis_input_tokens == 1000 and turn.reply_output_tokens == 30
    expected = estimate_cost_usd("openai/gpt-4.1-mini", 1500, 50)
    assert turn.cost_usd == expected
    assert estimate_cost_usd("unknown/model", 100, 100) is None
    assert estimate_cost_usd("openai/gpt-4.1-mini", 0, 0) == 0.0
