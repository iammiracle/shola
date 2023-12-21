from pydantic import typing
from typing import Optional, List, Union
from utils.schema import AbstractModel, ResponseModel, RoleOptions, User

class Items(AbstractModel):
    id: str
    name: str
    price: float
    url: Optional[str]

class BargainRuleCreate(AbstractModel):
    name: str
    objective: Optional[str]
    scope: str
    threshold: float
    items: Optional[List[Items]]
    # store_id: int
    
class Store(AbstractModel):
    name: str

# Bargain Rule Response
class BargainRuleResponse(BargainRuleCreate):
    id: int
    creator: User
    name: str    
    store: Store
    created_by: int
    objective: str
    scope: str
    threshold: float

# Bargain Rule Response DTO
class MessageBargainRuleResp(ResponseModel):
    data: BargainRuleResponse

# All Bargain Rules Response DTO
class MessageListBargainRuleResp(ResponseModel):
    data: List[BargainRuleResponse]

# Bargain Rule Update
class BargainRuleUpdate(AbstractModel):
    name: Optional[str] = None
    objective: Optional[str] = None
    scope: Optional[str] = None
    threshold: Optional[float] = None
    items: Optional[List[Items]] = None

# ccf5d9a047d840 10