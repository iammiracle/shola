# python imports
from datetime import datetime
from typing import Optional, List

# 3rd party
from pydantic import EmailStr

# application import
from utils.schema import AbstractModel, ResponseModel

# User schema shared by response models across the API
class User(AbstractModel):
    first_name: str
    last_name: str
    email: EmailStr


# Email DTO (Used for token verification)
class TokenData(AbstractModel):
    email: EmailStr
    
class Stores(AbstractModel):
    slug: str
    type: str
    url: str
    store_id: str
    currency: str
    money_format: str
    timezone: str
    active: Optional[bool]


# Create new user
class UserCreate(AbstractModel):
    first_name: str
    last_name: Optional[str] = False
    email: EmailStr
    # password: Optional[str] = False
    is_verified: bool = False


# ORM response
class UserResponse(AbstractModel):
    first_name: str
    last_name: str
    email: EmailStr
    date_created: datetime
    stores: Optional[List[Stores]] = []


# Password Data for password reset
class PasswordData(AbstractModel):
    password: str


# Password data for Change Password
class ChangePassword(PasswordData):
    old_password: str


# User Update DTO
class UserUpdate(AbstractModel):
    first_name: Optional[str]
    last_name: Optional[str]


# Req-Res Response DTO
class MessageUserResponse(ResponseModel):
    data: UserResponse


# Token DTO
class Token(AbstractModel):
    token: str


# Refresh Token DTO
class RefreshToken(Token):
    header: str


# Login ORM Response
class LoginResponse(AbstractModel):
    data: UserResponse

    refresh_token: RefreshToken


# Req-Res Login Response
class MessageLoginResponse(ResponseModel):
    data: LoginResponse
    access_token: str
    token_type: str