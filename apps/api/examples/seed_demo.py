"""Seed (or refresh) the local demo store for the widget, the `/demo` storefront and the merchant app.

Creates a merchant, an active custom store and the demo pricing rules/products from
`src/catalog/demo.py` (store f9cb5b906fde46; rules 2664ac42bba148, demo-new-stock, demo-last-chance).
Safe to run again: it updates the demo store and rules in place. No Shopify account is needed.

    cd apps/api/src && uv run python ../examples/seed_demo.py

The merchant's password is a throwaway test value for local use only: merchant@example.com /
e2e-test-password.
"""
import os
import sys

sys.path.insert(0, os.getcwd())

from sqlalchemy import text  # noqa: E402

from auth.models import User  # noqa: E402
from auth.security import hash_password  # noqa: E402
from catalog.demo import DEMO_PRODUCTS, DEMO_RULES  # noqa: E402
from database import SessionFactory  # noqa: E402
from rule.models import Objective, Rule, Scopes  # noqa: E402
from store.models import Store, StoreMember, StoreType  # noqa: E402

STORE_SLUG = "f9cb5b906fde46"

db = SessionFactory()

# Existing local databases were created before StoreType.CUSTOM existed.
db.execute(text("ALTER TYPE storetype ADD VALUE IF NOT EXISTS 'CUSTOM'"))
db.commit()

user = db.query(User).filter(User.email == "merchant@example.com").first()
if not user:
    user = User(
        first_name="Demo",
        last_name="Merchant",
        email="merchant@example.com",
        password=hash_password("e2e-test-password"),
        is_verified=True,
    )
    db.add(user)
    db.flush()

store = db.query(Store).filter(Store.slug == STORE_SLUG).first()
if not store:
    store = Store(created_by=user.id, slug=STORE_SLUG)
    db.add(store)
store.name = "Shola Demo Store"
store.type = StoreType.CUSTOM
store.url = "demo.example"
store.store_id = "demo-store-1"
store.access_token = None
store.currency = "USD"
store.money_format = "${{amount}}"
store.timezone = "Europe/Stockholm"
store.active = True
db.flush()

member = (
    db.query(StoreMember)
    .filter(StoreMember.store_id == store.id, StoreMember.member_id == user.id)
    .first()
)
if not member:
    db.add(StoreMember(store_id=store.id, member_id=user.id, role="Admin"))

for spec in DEMO_RULES:
    rule = (
        db.query(Rule)
        .filter(Rule.store_id == store.id, Rule.slug == spec["slug"])
        .first()
    )
    if not rule:
        rule = Rule(store_id=store.id, slug=spec["slug"], created_by=user.id)
        db.add(rule)
    rule.name = spec["name"]
    rule.objective = Objective.INCREASE_CONVERSION
    rule.scope = Scopes.PRODUCTS
    rule.threshold = spec["threshold"]
    rule.active = True
    rule.items = [
        {
            "product_id": product["id"],
            "variant_id": product["variantId"],
            "name": product["title"],
            "price": product["price"],
            "url": None,
            "handle": product["handle"],
        }
        for product in DEMO_PRODUCTS
        if product["ruleSlug"] == spec["slug"]
    ]

db.commit()
print(
    f"seeded store {STORE_SLUG} with {len(DEMO_RULES)} rules and {len(DEMO_PRODUCTS)} products"
)
