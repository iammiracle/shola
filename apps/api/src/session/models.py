import enum
from sqlalchemy import Boolean, Column, ForeignKey, String, text, Float, Integer, Enum, ARRAY
from sqlalchemy.dialects.postgresql import JSON, JSONB
from sqlalchemy.orm import relationship

from utils.model_utils import AbstractModel

    
    
class RuleSession(AbstractModel):
    __tablename__ = "sessions"
    
    slug = Column(String, nullable=False)
    chats = Column(JSON)
    truce = Column(Float)
    active = Column(Boolean, server_default=text("false"))
    
    discount_code = Column(String)
    item =  Column(JSONB)
    checkout_token = Column(String)
    
    
    rule_id = Column(ForeignKey("rules.id", ondelete="CASCADE"), nullable=False)
    rule = relationship("Rule", passive_deletes=True)
    
    store_id = Column(ForeignKey("stores.id", ondelete="CASCADE"), nullable=False)
    store = relationship("Store", passive_deletes=True)