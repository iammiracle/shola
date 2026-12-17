from sqlalchemy import TIMESTAMP, Column, Integer, URL, create_engine, text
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
engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    pool_size=10,
    max_overflow=20,
    pool_recycle=3600,
    pool_pre_ping=True,
)

# Creating and Managing session.
SessionFactory = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Domain Modelling Dependency
Base = declarative_base()


class AbstractModel(Base):
    """Base ORM model: integer id and created/updated timestamps."""

    __abstract__ = True

    id = Column(Integer, nullable=False, primary_key=True)
    date_created = Column(TIMESTAMP(timezone=True), server_default=text("NOW()"))
    date_updated = Column(TIMESTAMP(timezone=True), server_default=text("NOW()"))


def get_db():
    """FastAPI dependency: one SQLAlchemy session per request."""
    db = SessionFactory()

    try:
        yield db
    except Exception:
        # Re-raise: FastAPI now passes errors (HTTPException, validation errors) into
        # yield dependencies, and swallowing them turns every one into a 500.
        db.rollback()
        raise
    finally:
        db.close()
