# 3rd party imports
from sqlalchemy import Boolean, Column, ForeignKey, String, text
from sqlalchemy.orm import relationship

# application imports
from utils.model_utils import AbstractModel


class User(AbstractModel):
    # User Table
    __tablename__ = "users"
    
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=True)
    email = Column(String, unique=True)
    password = Column(String, nullable=True)
    is_verified = Column(Boolean, nullable=False, server_default=text("false"))
    stores = relationship("Store", back_populates="creator")

class RefreshToken(AbstractModel):
    # Refresh Token Table
    __tablename__ = "user_refresh_token"
    
    user_id = Column(ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    token = Column(String, nullable=False)
    user = relationship("User", passive_deletes=True)