# python imports
from enum import Enum
from typing import List, Optional, Union

# 3rd party imports
from pydantic import EmailStr

# application imports
from auth.schemas import User
from utils.schema import AbstractModel, ResponseModel


class RoleOptions(Enum):
    admin = "Admin"
    member = "Member"


class ShopifyStoreConnect(AbstractModel):
    url: str
    
class ShopifyStoreConnectResponse(ShopifyStoreConnect):
    auth_url: str
    
class MessageShopifyStoreConnectResponse(ResponseModel):
    auth_url: str

# Store Create DTO
class StoreCreate(AbstractModel):
    name: str

# Store Member
class StoreMember(AbstractModel):
    role: str
    member: User


# Store Response
class StoreResponse(StoreCreate):
    id: int
    slug: str
    type: str
    url: str
    store_id: str
    currency: str
    money_format: str
    timezone: str
    active: Optional[bool]
    creator: User
    members: Union[List[StoreMember], None]


# Store Response DTO
class MessageStoreResp(ResponseModel):
    data: StoreResponse


# All Store Response DTO
class MessageListStoreResp(ResponseModel):
    data: List[StoreResponse]


# Store Update
class StoreUpdate(AbstractModel):
    name: Optional[str] = None

class ActivateStore(AbstractModel):
    active: Optional[bool] = False

# Update Role
class UpdateRole(AbstractModel):
    role: RoleOptions


# Store Store Resp
class Store(AbstractModel):
    name: str
    slug: str


# StoreMember Response DTO
class StoreMemberResponse(AbstractModel):
    id: int
    store: Store
    user: User
    role: str


# StoreMemberResponse DTO
class MessageStoreMembResp(ResponseModel):
    data: StoreMemberResponse


# List of StoreMembersResponse DTO
class MessageListStoreMemResp(ResponseModel):
    data: List[StoreMemberResponse]


# Join Store
class JoinStore(AbstractModel):
    email: EmailStr


# Update StoreMemberRole
class UpdateStoreMember(AbstractModel):
    role: RoleOptions


# Invite Store Resp
class InviteStoreResponse(ResponseModel):
    data: str