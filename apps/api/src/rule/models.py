import enum
from sqlalchemy import Boolean, Column, ForeignKey, String, text, Float, Integer, Enum, ARRAY
from sqlalchemy.dialects.postgresql import JSON, JSONB
from sqlalchemy.orm import relationship

from utils.model_utils import AbstractModel

class Scope(enum.Enum):
    SINGLE_PRODUCT = "single_product"
    ALL_PRODUCTS = "all_products"
    COLLECTIONS = "collections"
    CATEGORIES = "categories"
    CART = "cart"
    
class Objective(enum.Enum):
    INCREASE_CONVERSION = "increase_conversion"


class BargainRule(AbstractModel):
    __tablename__ = "bargain_rule"
        
    # user_id = Column(Integer, ForeignKey("users.id"), nullable=False)  
    # user = relationship("User", back_populates="bargain_rule")
    
    created_by = Column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    creator = relationship("User")
    
    name = Column(String, nullable=False)
    objective = Column(Enum(Objective))
    
    scope = Column(Enum(Scope))
    threshold = Column(Float)
    
    items = Column(JSONB)
    
    store_id = Column(ForeignKey("store.id", ondelete="CASCADE"), nullable=False)
    store = relationship("Store", passive_deletes=True)