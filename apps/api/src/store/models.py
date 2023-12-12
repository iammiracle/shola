# 3rd party imports
from sqlalchemy import Boolean, Column, ForeignKey, Integer, String, text
from sqlalchemy.orm import relationship

# Application import
from utils.model_utils import AbstractModel
from auth.models import User


class Store(AbstractModel):
    __tablename__ = "store"
    
    name = Column(String, nullable=False)
    slug = Column(String, nullable=False)
    created_by = Column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    revoke_link = Column(Boolean, server_default=text("false"))
    creator = relationship("User")
    store_member = relationship(
        "StoreMember", back_populates="store", cascade="all, delete-orphan"
    )

    
    
# Store Member Table.
class StoreMember(AbstractModel):
    __tablename__ = "store_member"
    
    store_id = Column(
        Integer, ForeignKey("store.id", ondelete="CASCADE"), nullable=False
    )
    member_id = Column(
        Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False
    )
    role = Column(String, nullable=False)
    member = relationship("User")
    store = relationship("Store")

