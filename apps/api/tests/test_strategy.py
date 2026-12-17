"""Strategy table tests (no LLM). List price 100, floor 80 unless stated."""
import pytest

from negotiator.state import (
    DEAL_REJECTED,
    FAILED,
    NEGOTIATING,
    PENDING_CONFIRMATION,
    Analysis,
    NegotiationState,
)
from negotiator.strategy import decide


def state(current=100.0, round_=1, list_price=100.0, floor=80.0):
    s = NegotiationState.start(list_price, floor)
    s.current_offer = current
    s.round = round_
    return s


def a(intent, price=None):
    return Analysis(intent=intent, price_requested=price)


@pytest.mark.parametrize(
    "current, round_, analysis, expected_price, expected_status",
    [
        # Counter-offers between the floor and our offer: 30% of the gap in rounds 1-2, 50% later, at least 5.
        (
            100,
            1,
            a("negotiate", 90),
            95.0,
            NEGOTIATING,
        ),  # gap 10 -> 3, raised to the minimum 5
        (100, 1, a("negotiate", 82), 94.6, NEGOTIATING),  # gap 18 -> 5.4
        (100, 2, a("negotiate", 80), 94.0, NEGOTIATING),  # gap 20 -> 6
        (100, 3, a("negotiate", 82), 91.0, NEGOTIATING),  # later round: gap 18 -> 9
        (90, 5, a("negotiate", 84), 85.0, NEGOTIATING),  # gap 6 -> 3, min 5 -> 85
        # Offers below the floor: 10% of the margin to the floor, at most 10; never below the floor.
        (100, 1, a("negotiate", 50), 98.0, NEGOTIATING),  # margin 20 -> 2
        (80, 4, a("negotiate", 50), 80.0, NEGOTIATING),  # already at the floor
        # Offer >= our current offer: pending confirmation at their price.
        (95, 2, a("negotiate", 95), 95.0, PENDING_CONFIRMATION),
        (95, 2, a("negotiate", 98), 98.0, PENDING_CONFIRMATION),
        # Above the list price: back to the list price, keep negotiating.
        (95, 2, a("negotiate", 120), 100.0, NEGOTIATING),
        # Accept without a price: pending at our current offer.
        (92.5, 3, a("accept"), 92.5, PENDING_CONFIRMATION),
        # Accept naming a higher price: honour it, capped at the list price.
        (92.5, 3, a("accept", 94), 94.0, PENDING_CONFIRMATION),
        (92.5, 3, a("accept", 150), 100.0, PENDING_CONFIRMATION),
        # Accept naming a LOWER price is a counter-offer, not a deal (Bargain change 1).
        (100, 1, a("accept", 81), 94.3, NEGOTIATING),
        # Reject paths.
        (95, 2, a("reject_offer"), 95.0, DEAL_REJECTED),
        (95, 2, a("reject_negotiation"), 95.0, FAILED),
        # No price: hold firm.
        (95, 2, a("inquire"), 95.0, NEGOTIATING),
        (95, 2, a("negotiate"), 95.0, NEGOTIATING),
    ],
)
def test_strategy_table(current, round_, analysis, expected_price, expected_status):
    d = decide(state(current, round_), analysis)
    assert (d.price, d.status) == (pytest.approx(expected_price), expected_status)
    assert d.previous_offer == current


def test_min_concession_never_undercuts_the_shoppers_offer():
    # Previous strategy: gap 2, concession max(0.6, 5) = 5 -> 93, below the shopper's 98. Bargain takes 98 (change 2).
    d = decide(state(100, 1), a("negotiate", 98))
    assert (d.price, d.status) == (98.0, PENDING_CONFIRMATION)


@pytest.mark.parametrize("offer", [1, 10, 50, 79.99, 80, 81, 85, 90, 99, 100, 101, 500])
@pytest.mark.parametrize("round_", [1, 2, 3, 10])
@pytest.mark.parametrize("intent", ["negotiate", "accept", "inquire", "clarify"])
def test_never_below_floor_or_above_list(offer, round_, intent):
    s = state(100, round_)
    for _ in range(30):  # keep pushing the same offer
        d = decide(s, a(intent, offer))
        assert 80.0 <= d.price <= 100.0
        s.current_offer, s.round = d.price, s.round + 1


def test_repeated_lowballs_converge_to_floor_not_below():
    s = state(100, 1)
    prices = []
    for _ in range(60):
        d = decide(s, a("negotiate", 10))
        prices.append(d.price)
        s.current_offer, s.round = d.price, s.round + 1
    assert prices == sorted(prices, reverse=True)
    # 10% of the remaining margin each time: approaches the floor, never crosses it.
    assert 80.0 <= prices[-1] < 80.1


def test_concessions_per_round():
    # Same gap, early vs late round.
    early = decide(state(100, 2), a("negotiate", 70 + 10))  # gap 20 * 0.3 = 6
    late = decide(state(100, 3), a("negotiate", 80))  # gap 20 * 0.5 = 10
    assert early.price == 94.0
    assert late.price == 90.0


def test_floor_above_list_is_clamped():
    s = NegotiationState.start(100, 120)
    assert s.minimum_price == 100
    assert decide(s, a("negotiate", 50)).price == 100
