import enum
from sqlalchemy import Boolean, Column, ForeignKey, String, text, Float, Integer, Enum, ARRAY
from sqlalchemy.dialects.postgresql import JSON, JSONB
from sqlalchemy.orm import relationship

from utils.model_utils import AbstractModel

class Scopes(enum.Enum):
    MONTHLY = "monthly"
    YEARLY = "yearly"

class Plan(AbstractModel):
    __tablename__ = "plans"
    
    created_by = Column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    creator = relationship("User")
    
    name = Column(String, nullable=False)
    price = Column(Float)
    
    items = Column(JSONB)
    
    store_id = Column(ForeignKey("stores.id", ondelete="CASCADE"), nullable=False)
    store = relationship("Store", passive_deletes=True)