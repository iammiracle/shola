from pydantic import Field, field_serializer
from typing import Optional, List, Union
from utils.schema import AbstractModel, ResponseModel, RoleOptions, User
from datetime import datetime, timezone
from rule.schemas import RuleResponse, Items


def current_utc_timestamp():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S%z")

class ChatMessage(AbstractModel):
    role: str
    content: str
    # timestamp: str = Field(default_factory=current_utc_timestamp)
    

class Item(AbstractModel):
    item_name: str
    item_url: Optional[str] = None
    retail_price: Optional[float] = None
    minimum_price: Optional[float] = None


class PublicChatMessage(ChatMessage):
    """Shopper-facing chat entry. System prompts are blanked: sessions created before the Shola engine
    stored a system prompt that contained the minimum price."""

    @field_serializer("content")
    def _hide_system_prompt(self, content: str) -> str:
        return "" if self.role == "system" else content


class PublicItem(AbstractModel):
    """Shopper-facing item. No minimum price: that is the merchant's floor and is never sent to shoppers."""

    item_name: str
    item_url: Optional[str] = None
    retail_price: Optional[float] = None


class NegotiationFields(AbstractModel):
    """Negotiation state set by the engine (all optional: older sessions have none)."""

    product_id: Optional[str] = None
    variant_id: Optional[str] = None
    negotiation_status: Optional[str] = None
    current_offer: Optional[float] = None
    negotiation_round: Optional[int] = None
    final_price: Optional[float] = None
    currency: Optional[str] = None   # the store's currency, else DEFAULT_CURRENCY


class SessionCreate(AbstractModel):
    # chats: Optional[List]
    rule_slug: str
    product_id: Optional[str] = None
    variant_id: Optional[str] = None
    # item: Optional[Item]
    # store_id: int
    
class Store(AbstractModel):
    name: str
    slug: str
    
class Rule(AbstractModel):
    # id: int
    name: str
    objective: Optional[str]
    scope: str
    threshold: float
    items: Optional[List[Items]]


class PublicRule(AbstractModel):
    """Shopper-facing rule: no threshold (the threshold sets the floor price)."""

    name: str
    scope: str
    items: Optional[List[Items]]

# Session Response (public: the widget reads it)
class SessionResponse(NegotiationFields):
    id: int
    slug: str
    truce: Optional[float] = None    
    store: Store
    chats: Optional[List[PublicChatMessage]]
    rule: PublicRule
    item: Optional[PublicItem]
    
# Session Response (merchant: store members only)
class GetAllSessionResponse(NegotiationFields):
    id: int
    slug: str
    truce: Optional[float] = None    
    store: Store
    chats: Optional[List[ChatMessage]]
    date_created: datetime
    rule: Rule
    item: Optional[Item]
    
# Session Response DTO
class MessageSessionResp(ResponseModel):
    data: SessionResponse

# All Session Response DTO
class MessageListSessionResp(ResponseModel):
    data: List[GetAllSessionResponse]

# Session Update
class SessionUpdate(AbstractModel):
    # truce: Optional[float] = None
    chats: Optional[List[ChatMessage]] = None
    
class SessionUpdateDiscountCode(AbstractModel):
    discount_code: str
    active: bool
    checkout_token: str
    checkout_url: Optional[str] = None
        
class ChatSession(AbstractModel):
    chats: Optional[List[ChatMessage]]

    
class SessionCheckout(AbstractModel):
    variant_id: Optional[str] = None
