import enum
from sqlalchemy import Boolean, Column, ForeignKey, String, text, Float, Integer, Enum, ARRAY, TIMESTAMP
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
    checkout_url = Column(String)            # Shopify checkout web_url, so a repeated checkout call returns it

    # Negotiation state, written by the engine (session/negotiation.py). Added for the Shola engine;
    # utils/schema_updates.py adds these columns to an existing `sessions` table at startup.
    product_id = Column(String)
    variant_id = Column(String)
    customer_id = Column(String)
    negotiation_status = Column(String)          # negotiating | pending_confirmation | deal_rejected | agreed | failed | cancelled
    current_offer = Column(Float)
    previous_offer = Column(Float)
    last_customer_offer = Column(Float)
    negotiation_round = Column(Integer)
    final_price = Column(Float)                  # agreed price; `truce` is set to the same value for checkout
    negotiation = Column(JSONB)                  # last analysis and a per-turn log
    completed_at = Column(TIMESTAMP(timezone=True))
    
    rule_id = Column(ForeignKey("rules.id", ondelete="CASCADE"), nullable=False)
    rule = relationship("Rule", passive_deletes=True)
    
    store_id = Column(ForeignKey("stores.id", ondelete="CASCADE"), nullable=False)
    store = relationship("Store", passive_deletes=True)

    @property
    def currency(self) -> str:
        """The store's currency, else DEFAULT_CURRENCY (shopper-facing responses carry it)."""
        from negotiator.prompt import default_currency
        return (self.store.currency if self.store else None) or default_currency()
