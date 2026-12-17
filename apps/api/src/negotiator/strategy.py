"""Deterministic pricing strategy. No LLM.

Two holes in the original strategy are closed (both marked "Shola change" below):

1. An `accept` branch that honoured any price the shopper named as long as it was above the floor
   would let "deal at <floor + 1>" skip the whole negotiation. Here an "accept" that names a price
   below the current offer is handled as a counter-offer.
2. A minimum concession ($5) could push the counter-offer below what the shopper had just offered.
   Here the counter-offer never drops below the shopper's offer; if it would, the shopper's offer is
   taken (pending confirmation).
"""
from dataclasses import dataclass

from negotiator.state import (
    DEAL_REJECTED,
    FAILED,
    NEGOTIATING,
    PENDING_CONFIRMATION,
    Analysis,
    NegotiationState,
)


@dataclass(frozen=True)
class StrategyConfig:
    # Rounds 1..early_rounds concede early_concession of the gap, later rounds late_concession.
    early_rounds: int = 2
    early_concession: float = 0.3
    late_concession: float = 0.5
    # "Don't make tiny concessions. Move at least $5."
    min_concession: float = 5.0
    # Offer below the floor: concede 10% of the margin left above the floor, at most $10.
    lowball_concession_share: float = 0.1
    lowball_concession_cap: float = 10.0


DEFAULT_CONFIG = StrategyConfig()


@dataclass(frozen=True)
class Decision:
    price: float
    previous_offer: float
    status: str


def decide(
    state: NegotiationState, analysis: Analysis, config: StrategyConfig = DEFAULT_CONFIG
) -> Decision:
    """Next offer and status for one shopper turn.

    `state.round` must already count this turn (the round is incremented before the strategy runs).
    """
    current = state.current_offer
    floor = state.minimum_price
    list_price = state.list_price
    price = analysis.price_requested
    intent = analysis.intent

    previous_offer = current
    next_price = current
    status = NEGOTIATING

    if intent == "accept" and (price is None or price >= current):
        # The shopper accepted our offer (or offered more). Wait for confirmation.
        status = PENDING_CONFIRMATION
        next_price = current if price is None else min(price, list_price)

    elif intent == "reject_negotiation":
        status = FAILED

    elif intent == "reject_offer":
        # Rejected this offer but still open to negotiating. Hold the price.
        status = DEAL_REJECTED
        next_price = current

    elif price is not None:
        # Shola change 1: also reached by an "accept" naming a price below our offer.
        if price < floor:
            # Below the floor: small concession towards them, never under the floor.
            gap_to_floor = current - floor
            concession = 0.0
            if gap_to_floor > 0:
                concession = min(
                    gap_to_floor * config.lowball_concession_share,
                    config.lowball_concession_cap,
                )
            next_price = max(current - concession, floor)

        elif price >= current:
            if price > list_price:
                # Above the list price: go back to the list price and keep negotiating.
                next_price = list_price
                status = NEGOTIATING
            else:
                next_price = price
                status = PENDING_CONFIRMATION

        else:
            # A real counter-offer between the floor and our offer.
            gap = current - price
            share = (
                config.early_concession
                if state.round <= config.early_rounds
                else config.late_concession
            )
            concession = max(gap * share, config.min_concession)
            next_price = current - concession
            if next_price <= price:
                # Shola change 2: never offer less than the shopper asked for. Take their price.
                next_price = price
                status = PENDING_CONFIRMATION
    # else: no price given. Hold firm and wait for a counter-offer.

    # Final check: never below the floor, never above the list price.
    final_price = min(max(next_price, floor), list_price)
    return Decision(
        price=round(final_price, 2), previous_offer=previous_offer, status=status
    )
