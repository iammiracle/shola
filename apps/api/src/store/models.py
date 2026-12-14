# 3rd party imports
from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, text, Enum
from sqlalchemy.orm import relationship

# Application import
import enum
from database import AbstractModel
from auth.models import User

class StoreType(enum.Enum):
    SHOPIFY = "shopify"
    WORDPRESS = "wordpress"
    MANGENTO = "magento"
    CUSTOM = "custom"

class Store(AbstractModel):
    __tablename__ = "stores"
    
    name = Column(String, nullable=False)
    
    type = Column(Enum(StoreType))
    url = Column(String)
    store_id = Column(String)
    access_token = Column(String)
    
    slug = Column(String, nullable=False)
    revoke_link = Column(Boolean, server_default=text("false"))
    
    created_by = Column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    creator = relationship("User", back_populates="stores")
    store_member = relationship(
        "StoreMember", back_populates="store", cascade="all, delete-orphan"
    )
    timezone = Column(String, nullable=True)
    currency = Column(String, nullable=True)
    money_format = Column(String, nullable=True)
    active = Column(Boolean, server_default=text("false"))
    
# Store Member Table.
class StoreMember(AbstractModel):
    __tablename__ = "store_members"
    
    store_id = Column(
        Integer, ForeignKey("stores.id", ondelete="CASCADE"), nullable=False
    )
    member_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    role = Column(String, nullable=False)
    member = relationship("User")
    store = relationship("Store")
    

