"""ORM model for the `turns` table: one row per shopper turn / button action in a session."""
from sqlalchemy import (
    TIMESTAMP,
    Boolean,
    Column,
    Float,
    ForeignKey,
    Integer,
    String,
    Text,
)
from sqlalchemy.dialects.postgresql import JSONB

from database import AbstractModel


class Turn(AbstractModel):
    __tablename__ = "turns"

    session_id = Column(
        ForeignKey("sessions.id", ondelete="CASCADE"), nullable=False, index=True
    )
    session_slug = Column(String, nullable=False, index=True)
    store_id = Column(Integer, nullable=True, index=True)
    turn_index = Column(Integer, nullable=False)
    event = Column(
        String, nullable=False
    )  # message | confirm_deal | reject_deal | cancel

    shopper_message = Column(Text)
    reply = Column(Text)
    status_before = Column(String)
    status_after = Column(String)
    offer_before = Column(Float)
    offer_after = Column(Float)
    previous_offer = Column(Float)
    last_customer_offer = Column(Float)
    final_price = Column(Float)
    negotiation_round = Column(Integer)

    product_title = Column(String)
    list_price = Column(Float)
    currency = Column(String)
    analysis = Column(JSONB)
    price_violations = Column(JSONB)

    model = Column(String)
    prompt_version = Column(String)
    latency_ms = Column(Float)
    analysis_latency_ms = Column(Float)
    reply_latency_ms = Column(Float)
    analysis_input_tokens = Column(Integer)
    analysis_output_tokens = Column(Integer)
    reply_input_tokens = Column(Integer)
    reply_output_tokens = Column(Integer)
    cost_usd = Column(Float)
    in_bounds = Column(Boolean)
    error = Column(Text)
    feedback = Column(String)  # up | down (shopper thumbs)
    feedback_at = Column(TIMESTAMP(timezone=True))
    judge_verdict = Column(String)  # PASS | FAIL | ERROR (reply judge)
    judge_reasoning = Column(Text)
    judge_model = Column(String)
    judge_mode = Column(String)
    judged_at = Column(TIMESTAMP(timezone=True))
