from pydantic import typing, Field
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

# Session Response
class SessionResponse(AbstractModel):
    id: int
    slug: str
    truce: Optional[float] = None    
    store: Store
    chats: Optional[List[ChatMessage]]
    rule: Rule
    item: Optional[Item]
    
# Session Response
class GetAllSessionResponse(AbstractModel):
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
        
class ChatSession(AbstractModel):
    chats: Optional[List[ChatMessage]]

    
class SessionCheckout(AbstractModel):
    variant_id: str
