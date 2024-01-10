from pydantic import typing, Field
from typing import Optional, List, Union
from utils.schema import AbstractModel, ResponseModel, RoleOptions, User
from datetime import datetime, timezone


def current_utc_timestamp():
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%S%z")

class ChatMessage(AbstractModel):
    role: str
    content: str
    timestamp: str = Field(default_factory=current_utc_timestamp)

class SessionCreate(AbstractModel):
    # chats: Optional[List]
    rule_slug: str
    # store_id: int
    
class Store(AbstractModel):
    name: str
    slug: str
    
class Rule(AbstractModel):
    name: str

# Session Response
class SessionResponse(AbstractModel):
    id: int
    slug: str
    truce: float    
    store: Store
    chats: List or []
    # rule: Rule

# Session Response
class GetAllSessionResponse(AbstractModel):
    id: int
    slug: str
    truce: float    
    store: Store
    chats: Optional[List[ChatMessage]]
    date_created: datetime
    
# Session Response DTO
class MessageSessionResp(ResponseModel):
    data: SessionResponse

# All Session Response DTO
class MessageListSessionResp(ResponseModel):
    data: List[GetAllSessionResponse]

# Session Update
class SessionUpdate(AbstractModel):
    truce: Optional[float] = None
    chats: Optional[List[ChatMessage]]
    
    
class ChatSession(AbstractModel):
    chats: Optional[List[ChatMessage]]

    
class SessionCheckout(AbstractModel):
    variant_id: str
