import os
from typing import Optional
from dotenv import load_dotenv
from functools import lru_cache
from utils.schema import AbstractSettings, BaseModel, EmailStr, BaseSettings

load_dotenv()

class DBSettings(AbstractSettings):
    """Database Settings

    Args:
        AbstractSettings (_type_): inherits Core settings.
    """
    
    # print(AbstractSettings)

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

    access_secret_key: str = os.getenv('FRONTEND_URL')
    refresh_secret_key: str = os.getenv('REFRESH_TIME_EXP')
    access_time_exp: int = int(os.getenv('REFRESH_TIME_EXP', 10000))
    refresh_time_exp: int = int(os.getenv('REFRESH_TIME_EXP', 3600))
    algorithm: str = os.getenv('ALGORITHM')
    frontend_url: str = os.getenv('FRONTEND_URL')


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