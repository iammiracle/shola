from sqlalchemy import URL, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# application import config.
from config import db_settings

# DB URL for connection.
# The driver is named explicitly: SQLAlchemy 2.1 maps a bare "postgresql://" to psycopg (v3),
# and this app ships psycopg2.
# DB_NAME falls back to DB_USERNAME for hosts where they are the same (e.g. the old ElephantSQL setup).
_db_name = db_settings.db_name or db_settings.db_username
SQLALCHEMY_DATABASE_URL = URL.create(
    "postgresql+psycopg2",
    username=db_settings.db_username,
    password=db_settings.db_password,
    host=db_settings.db_hostname,
    port=db_settings.db_port,
    database=_db_name,
)

# Creating DB engine
engine = create_engine(SQLALCHEMY_DATABASE_URL, pool_size=10, max_overflow=20, pool_recycle=3600, pool_pre_ping=True)

# Creating and Managing session.
SessionFactory = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Domain Modelling Dependency
Base = declarative_base()
