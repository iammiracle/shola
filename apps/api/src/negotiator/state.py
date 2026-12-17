"""Negotiation state shared by the engine, the REST session flow and the Socket.IO chat.

The state lives on the Shola session row (see session/negotiation.py), not in Redis.
"""
from dataclasses import asdict, dataclass, field
from typing import Optional

# Negotiation statuses (the chat contract's `status`).
NEGOTIATING = "negotiating"
PENDING_CONFIRMATION = "pending_confirmation"
DEAL_REJECTED = "deal_rejected"
AGREED = "agreed"
FAILED = "failed"
CANCELLED = "cancelled"

# The shopper can keep talking in these.
OPEN_STATUSES = frozenset({NEGOTIATING, PENDING_CONFIRMATION, DEAL_REJECTED})
# The negotiation is over in these (`bargain:session_ended`).
TERMINAL_STATUSES = frozenset({AGREED, FAILED, CANCELLED})

SENTIMENTS = ("positive", "neutral", "negative")
# Negotiation intents. The analysis may also say "offer", which means the same as "negotiate".
INTENTS = (
    "negotiate",
    "accept",
    "reject_offer",
    "reject_negotiation",
    "inquire",
    "clarify",
)
_INTENT_ALIASES = {
    "offer": "negotiate",
    "counter_offer": "negotiate",
    "counteroffer": "negotiate",
}


def _to_price(value) -> Optional[float]:
    """A positive number, or None. Accepts numbers and simple numeric strings."""
    if value is None or isinstance(value, bool):
        return None
    if isinstance(value, str):
        cleaned = "".join(ch for ch in value if ch.isdigit() or ch in ".,")
        if not cleaned:
            return None
        if "," in cleaned and "." not in cleaned:
            head, _, tail = cleaned.rpartition(",")
            cleaned = head.replace(",", "") + ("." + tail if len(tail) != 3 else tail)
        else:
            cleaned = cleaned.replace(",", "")
        try:
            value = float(cleaned)
        except ValueError:
            return None
    try:
        value = float(value)
    except (TypeError, ValueError):
        return None
    return round(value, 2) if value > 0 else None


@dataclass
class Analysis:
    """What the analysis node read from the shopper's last message."""

    sentiment: str = "neutral"
    intent: str = "inquire"
    price_requested: Optional[float] = None

    @classmethod
    def from_raw(cls, raw: dict) -> "Analysis":
        raw = raw or {}
        sentiment = str(raw.get("sentiment") or "neutral").strip().lower()
        if sentiment not in SENTIMENTS:
            sentiment = "neutral"
        price = _to_price(raw.get("priceRequested", raw.get("price_requested")))
        intent = str(raw.get("intent") or "").strip().lower()
        intent = _INTENT_ALIASES.get(intent, intent)
        if intent not in INTENTS:
            intent = "negotiate" if price is not None else "inquire"
        return cls(sentiment=sentiment, intent=intent, price_requested=price)

    def to_dict(self) -> dict:
        return {
            "sentiment": self.sentiment,
            "intent": self.intent,
            "priceRequested": self.price_requested,
        }


@dataclass
class Product:
    """The product being negotiated, from the store's pricing rule (never mock data)."""

    id: Optional[str]
    title: str
    list_price: float
    minimum_price: float
    variant_id: Optional[str] = None
    url: Optional[str] = None
    currency: Optional[str] = None
    money_format: Optional[str] = None


@dataclass
class NegotiationState:
    """Prices decided by code. The LLM never sets any of these."""

    list_price: float
    minimum_price: float
    current_offer: float
    previous_offer: Optional[float] = None
    last_customer_offer: Optional[float] = None
    round: int = 0
    status: str = NEGOTIATING
    final_price: Optional[float] = None
    analysis: Analysis = field(default_factory=Analysis)

    @classmethod
    def start(cls, list_price: float, minimum_price: float) -> "NegotiationState":
        list_price = round(float(list_price), 2)
        minimum_price = round(min(float(minimum_price), list_price), 2)
        return cls(
            list_price=list_price, minimum_price=minimum_price, current_offer=list_price
        )

    @property
    def is_open(self) -> bool:
        return self.status in OPEN_STATUSES

    def to_dict(self) -> dict:
        data = asdict(self)
        data["analysis"] = self.analysis.to_dict()
        return data
