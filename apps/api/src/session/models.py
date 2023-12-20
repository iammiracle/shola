import enum
from sqlalchemy import Boolean, Column, ForeignKey, String, text, Float, Integer, Enum, ARRAY
from sqlalchemy.dialects.postgresql import JSON, JSONB
from sqlalchemy.orm import relationship

from utils.model_utils import AbstractModel

    
    
class BargainSession(AbstractModel):
    __tablename__ = "sessions"
    
    slug = Column(String, nullable=False)
    chats = Column(JSON)
    truce = Column(Float)
    
    
    rule_id = Column(ForeignKey("bargain_rule.id", ondelete="CASCADE"), nullable=False)
    rule = relationship("BargainRule", passive_deletes=True)
    
    store_id = Column(ForeignKey("store.id", ondelete="CASCADE"), nullable=False)
    store = relationship("Store", passive_deletes=True)