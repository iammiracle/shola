from pydantic import typing
from typing import Optional, List, Union
from utils.schema import AbstractModel, ResponseModel, RoleOptions, User

class ChatMessage(AbstractModel):
    sender: str
    message: str

class SessionCreate(AbstractModel):
    # chats: Optional[List]
    rule_id: int
    # store_id: int
    
class Store(AbstractModel):
    name: str
    
class Rule(AbstractModel):
    name: str

# Bargain Session Response
class SessionResponse(SessionCreate):
    id: int
    slug: str
    truce: float    
    store: Store
    chats: List | None
    # rule: Rule

# Bargain Session Response DTO
class MessageSessionResp(ResponseModel):
    data: SessionResponse

# All Bargain Session Response DTO
class MessageListSessionResp(ResponseModel):
    data: List[SessionResponse]

# Bargain Session Update
class SessionUpdate(AbstractModel):
    truce: Optional[float] = None
    
    
class ChatSession(AbstractModel):
    chats: Optional[List[ChatMessage]]

    