"""Additive schema updates for existing databases.

The app creates tables with `Base.metadata.create_all`, which never adds columns to a table that
already exists. These statements add the columns introduced since, and are safe to run on every start
(Postgres `ADD COLUMN IF NOT EXISTS`). Nothing is dropped or changed.
"""
from sqlalchemy import text

SESSION_COLUMNS = {
    "product_id": "VARCHAR",
    "variant_id": "VARCHAR",
    "customer_id": "VARCHAR",
    "negotiation_status": "VARCHAR",
    "current_offer": "DOUBLE PRECISION",
    "previous_offer": "DOUBLE PRECISION",
    "last_customer_offer": "DOUBLE PRECISION",
    "negotiation_round": "INTEGER",
    "final_price": "DOUBLE PRECISION",
    "negotiation": "JSONB",
    "completed_at": "TIMESTAMP WITH TIME ZONE",
    "checkout_url": "VARCHAR",
}


def apply(engine) -> None:
    with engine.begin() as conn:
        for name, ddl in SESSION_COLUMNS.items():
            conn.execute(text(f"ALTER TABLE sessions ADD COLUMN IF NOT EXISTS {name} {ddl}"))
