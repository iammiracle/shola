import enum
from sqlalchemy import (
    Boolean,
    Column,
    ForeignKey,
    String,
    text,
    Float,
    Integer,
    Enum,
    ARRAY,
)
from sqlalchemy.dialects.postgresql import JSON, JSONB
from sqlalchemy.orm import relationship

from database import AbstractModel


class Scopes(enum.Enum):
    PRODUCTS = "products"
    COLLECTIONS = "collections"
    CATEGORIES = "categories"
    CART = "cart"


class Objective(enum.Enum):
    INCREASE_CONVERSION = "increase_conversion"


class Rule(AbstractModel):
    __tablename__ = "rules"

    created_by = Column(
        Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    creator = relationship("User")

    name = Column(String, nullable=False)
    objective = Column(Enum(Objective))
    slug = Column(String, nullable=False)

    scope = Column(Enum(Scopes))
    threshold = Column(Float)

    items = Column(JSONB)

    active = Column(Boolean, server_default=text("false"))

    store_id = Column(ForeignKey("stores.id", ondelete="CASCADE"), nullable=False)
    store = relationship("Store", passive_deletes=True)
