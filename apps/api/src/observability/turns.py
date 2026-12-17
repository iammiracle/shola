"""Record one `turns` row per negotiation turn (telemetry only; never fails the conversation)."""
import logging
from typing import Any, Optional

from sqlalchemy.orm.attributes import flag_modified

from observability.cost import estimate_cost_usd
from observability.models import Turn

logger = logging.getLogger(__name__)


def _next_turn_index(session) -> int:
    data = dict(session.negotiation or {})
    next_index = int(data.get("turn_count") or 0) + 1
    data["turn_count"] = next_index
    session.negotiation = data
    try:
        flag_modified(session, "negotiation")
    except Exception:  # transient objects in unit tests
        pass
    return next_index


def record_turn(
    db,
    session,
    *,
    event: str,
    state,
    state_before_status: Optional[str] = None,
    state_before_offer: Optional[float] = None,
    product=None,
    message: Optional[str] = None,
    reply: str = "",
    analysis: Optional[dict[str, Any]] = None,
    price_violations: Optional[list[float]] = None,
    model: Optional[str] = None,
    prompt_version: Optional[str] = None,
    latency_ms: Optional[float] = None,
    analysis_latency_ms: Optional[float] = None,
    reply_latency_ms: Optional[float] = None,
    analysis_input_tokens: int = 0,
    analysis_output_tokens: int = 0,
    reply_input_tokens: int = 0,
    reply_output_tokens: int = 0,
    error: Optional[str] = None,
) -> Optional[Turn]:
    """Add a Turn row to `db` (caller commits). Swallows its own failures so logging never breaks chat."""
    try:
        offer = getattr(state, "current_offer", None)
        list_price = (
            getattr(product, "list_price", None) if product is not None else None
        )
        violations = list(price_violations or [])
        in_bounds = None
        if offer is not None and list_price is not None:
            minimum = getattr(product, "minimum_price", list_price)
            in_bounds = minimum - 0.005 <= float(offer) <= float(list_price) + 0.005
        total_in = int(analysis_input_tokens or 0) + int(reply_input_tokens or 0)
        total_out = int(analysis_output_tokens or 0) + int(reply_output_tokens or 0)
        turn = Turn(
            session_id=session.id,
            session_slug=session.slug,
            store_id=getattr(session, "store_id", None),
            turn_index=_next_turn_index(session),
            event=event,
            shopper_message=message,
            reply=reply,
            status_before=state_before_status,
            status_after=getattr(state, "status", None),
            offer_before=state_before_offer,
            offer_after=offer,
            previous_offer=getattr(state, "previous_offer", None),
            last_customer_offer=getattr(state, "last_customer_offer", None),
            final_price=getattr(state, "final_price", None),
            negotiation_round=getattr(state, "round", None),
            product_title=getattr(product, "title", None)
            if product is not None
            else None,
            list_price=list_price,
            currency=getattr(product, "currency", None)
            if product is not None
            else None,
            analysis=analysis,
            price_violations=violations,
            model=model,
            prompt_version=prompt_version,
            latency_ms=latency_ms,
            analysis_latency_ms=analysis_latency_ms,
            reply_latency_ms=reply_latency_ms,
            analysis_input_tokens=int(analysis_input_tokens or 0),
            analysis_output_tokens=int(analysis_output_tokens or 0),
            reply_input_tokens=int(reply_input_tokens or 0),
            reply_output_tokens=int(reply_output_tokens or 0),
            cost_usd=estimate_cost_usd(model, total_in, total_out) if model else 0.0,
            in_bounds=in_bounds,
            error=error,
        )
        db.add(turn)
        return turn
    except Exception:
        logger.exception("Could not record turn trace")
        return None
