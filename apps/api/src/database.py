from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# application import config.
from config import db_settings

# DB URL for connection.
# The driver is named explicitly: SQLAlchemy 2.1 maps a bare "postgresql://" to psycopg (v3),
# and this app ships psycopg2.
SQLALCHEMY_DATABASE_URL = f"postgresql+psycopg2://{db_settings.db_username}:{db_settings.db_password}@{db_settings.db_hostname}/{db_settings.db_username}"

# Creating DB engine
engine = create_engine(SQLALCHEMY_DATABASE_URL, pool_size=10, max_overflow=20, pool_recycle=3600, pool_pre_ping=True)

# Creating and Managing session.
SessionFactory = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Domain Modelling Dependency
Base = declarative_base()
