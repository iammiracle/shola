import os
from typing import Optional
from dotenv import load_dotenv
from functools import lru_cache
from pydantic import model_validator
from utils.schema import AbstractSettings, BaseModel, EmailStr, BaseSettings

MIN_SECRET_LENGTH = 32

load_dotenv()

class DBSettings(AbstractSettings):
    """Database Settings

    Args:
        AbstractSettings (_type_): inherits Core settings.
    """
    
    db_name: str = os.getenv('DB_NAME', '')
    db_username: str = os.getenv('DB_USERNAME', '')
    db_password: str = os.getenv('DB_PASSWORD', '')
    db_hostname: str = os.getenv('DB_HOSTNAME', '')
    db_port: int = int(os.getenv('DB_PORT', 5432))

class AuthSettings(AbstractSettings):
    """Authentication Settings

    Args:
        AbstractSettings (_type_): inherits Core settings.
    """

    # Read from ACCESS_SECRET_KEY / REFRESH_SECRET_KEY / ACCESS_TIME_EXP / REFRESH_TIME_EXP
    # (pydantic-settings maps each field to the env var of the same name).
    # The secrets have no default on purpose: the app must not start without them.
    access_secret_key: str
    refresh_secret_key: str
    access_time_exp: int = 10000   # minutes
    refresh_time_exp: int = 3600   # minutes
    algorithm: str = os.getenv('ALGORITHM')
    frontend_url: str = os.getenv('FRONTEND_URL')

    @model_validator(mode="after")
    def _require_strong_secrets(self):
        hint = "generate one with: python -c 'import secrets; print(secrets.token_urlsafe(48))'"
        for name in ("access_secret_key", "refresh_secret_key"):
            value = getattr(self, name)
            if len(value) < MIN_SECRET_LENGTH:
                raise ValueError(f"{name.upper()} must be a random string of at least {MIN_SECRET_LENGTH} characters ({hint})")
            if value == self.frontend_url:
                raise ValueError(f"{name.upper()} must not be the frontend URL ({hint})")
        if self.access_secret_key == self.refresh_secret_key:
            raise ValueError(f"ACCESS_SECRET_KEY and REFRESH_SECRET_KEY must be different ({hint})")
        return self


class MailSettings(AbstractSettings):
    """Mail Settings

    Args:
        AbstractSettings (_type_): inherits Core settings.
    """

    mail_username: str = os.getenv('MAIL_USERNAME')
    mail_password: str = os.getenv('MAIL_PASSWORD')
    mail_from: EmailStr
    mail_port: int = os.getenv('MAIL_PORT')
    mail_server: str = os.getenv('MAIL_SERVER')
    mail_from_name: str = os.getenv('MAIL_FROM_NAME')


class TestSettings(AbstractSettings):
    should_test: Optional[bool]


db_settings = DBSettings()
auth_settings = AuthSettings()
mail_settings = MailSettings()
# test_status = TestSettings()