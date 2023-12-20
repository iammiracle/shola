from pydantic import typing
from typing import Optional, List, Union
from utils.schema import AbstractModel, ResponseModel, RoleOptions, User

class BargainRuleCreate(AbstractModel):
    name: str
    objective: str
    scope: str
    threshold: float
    items: Optional[List]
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
    scope: Optional[str]
    discount_threshold: Optional[float]
    
    