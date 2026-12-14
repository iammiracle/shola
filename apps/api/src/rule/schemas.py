from typing import Optional, List, Union
from utils.schema import AbstractModel, ResponseModel
from auth.schemas import User

class Items(AbstractModel):
    product_id: Optional[str] = None
    variant_id: Optional[str] = None
    name: str
    price: Optional[float] = None
    url: Optional[str] = None
    handle: Optional[str] = None

class RuleCreate(AbstractModel):
    name: str
    objective: Optional[str]
    scope: str
    threshold: float
    items: Optional[List[Items]]
    # store_id: int
    
class Store(AbstractModel):
    name: str
    slug: str
    store_id: str

# Rule Response
class RuleResponse(RuleCreate):
    id: int
    creator: User
    name: str    
    store: Store
    created_by: int
    objective: Optional[str] = None
    slug: str
    scope: str
    threshold: float
    active: Optional[bool] = False
    

# Rule Response DTO
class MessageRuleResp(ResponseModel):
    data: RuleResponse


# Public (shopper-facing) rule: what the Shopify theme extension and the widget need (rule slug, store,
# items with list prices). No threshold or any other floor/minimum field, and no creator.
class PublicRuleResponse(AbstractModel):
    id: int
    name: str
    slug: str
    scope: Optional[str] = None
    active: Optional[bool] = False
    items: Optional[List[Items]] = None
    store: Store


class MessagePublicRuleResp(ResponseModel):
    data: PublicRuleResponse

# All Rules Response DTO
class MessageListRuleResp(ResponseModel):
    data: List[RuleResponse]

# Rule Update
class RuleUpdate(AbstractModel):
    name: Optional[str] = None
    objective: Optional[str] = None
    scope: Optional[str] = None
    threshold: Optional[float] = None
    items: Optional[List[Items]] = None
    active: Optional[bool] = False

# ccf5d9a047d840 10