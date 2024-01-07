from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# application import config.
from config import db_settings

# DB URL for connection
SQLALCHEMY_DATABASE_URL = f"postgresql://{db_settings.db_username}:{db_settings.db_password}@{db_settings.db_hostname}/{db_settings.db_username}"

# Creating DB engine
engine = create_engine(SQLALCHEMY_DATABASE_URL, pool_size=10, max_overflow=20, pool_recycle=3600, pool_pre_ping=True)

# Creating and Managing session.
SessionFactory = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Domain Modelling Dependency
Base = declarative_base()

Base.metadata.bind = engine


# TEST_SQLALCHEMY_DATABASE_URL = SQLALCHEMY_DATABASE_URL + "_test"
# test_engine = create_engine(TEST_SQLALCHEMY_DATABASE_URL)
# TestFactory = sessionmaker(autoflush=False, autocommit=False, bind=test_engine)
# print("Database is Ready!")


def get_test_db():
    print("Test Database is Ready!")
    test_db = SessionFactory()

    try:
        yield test_db
    finally:
        test_db.close()