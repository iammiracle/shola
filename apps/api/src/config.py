import os
from typing import Optional
from dotenv import load_dotenv

from utils.schema import AbstractSettings, BaseModel, EmailStr, BaseSettings

class DBSettings(AbstractSettings):
    """Database Settings

    Args:
        AbstractSettings (_type_): inherits Core settings.
    """

    name: str = os.getenv('DB_NAME', 'test-db')
    username: str = os.getenv('DB_USERNAME', 'dbuser')
    password: str = os.getenv('DB_PASSWORD', 'REMOVED_SECRET')
    hostname: str = os.getenv('DB_HOSTNAME', 'nuffleupagus.db.elephantsql.com')
    port: int = int(os.getenv('DB_PORT', 5432))

class AuthSettings(AbstractSettings):
    """Authentication Settings

    Args:
        AbstractSettings (_type_): inherits Core settings.
    """

    access_secret_key: str = "JESUSISLORD"
    refresh_secret_key: str = "JESUSISLORD"
    access_time_exp: int = 10000
    refresh_time_exp: int = 36000
    algorithm: str = "HS256"
    frontend_url: str = "http://"


# class MailSettings(AbstractSettings):
#     """Mail Settings

#     Args:
#         AbstractSettings (_type_): inherits Core settings.
#     """

#     mail_username: str
#     mail_password: str
#     mail_from: EmailStr
#     mail_port: int
#     mail_server: str
#     mail_from_name: str


# class TestSettings(AbstractSettings):
#     should_test: Optional[bool]


db_settings = DBSettings()
# print(db_settings)
auth_settings = AuthSettings()
# mail_settings = MailSettings()
# test_status = TestSettings()