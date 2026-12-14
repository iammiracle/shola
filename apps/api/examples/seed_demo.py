"""Seed (or refresh) the local demo store for the widget and the `/bargain-ai` demo storefront.

Creates a merchant, an active custom store and an active rule with the products that
`apps/web/src/data/demo-catalog.ts` and `apps/widget/dev/index.html` use
(store f9cb5b906fde46, rule 2664ac42bba148, threshold 10%). Safe to run again: it updates the
demo store and rule in place. No Shopify account is needed.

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
from database import SessionFactory  # noqa: E402
from rule.models import Objective, Rule, Scopes  # noqa: E402
from store.models import Store, StoreMember, StoreType  # noqa: E402

STORE_SLUG = "f9cb5b906fde46"
RULE_SLUG = "2664ac42bba148"
ITEMS = [
    {"product_id": "8941757595961", "variant_id": "47526031294777",
     "name": "The Collection Snowboard: Hydrogen", "price": 600.0, "url": None,
     "handle": "the-collection-snowboard-hydrogen"},
    {"product_id": "8941757989177", "variant_id": "47526031950137",
     "name": "The Collection Snowboard: Liquid", "price": 749.95, "url": None,
     "handle": "the-collection-snowboard-liquid"},
    {"product_id": "demo-hoodie", "variant_id": "demo-hoodie-m",
     "name": "Alpine Hoodie", "price": 120.0, "url": None,
     "handle": "alpine-hoodie"},
    {"product_id": "demo-cap", "variant_id": "demo-cap-one",
     "name": "Trail Cap", "price": 35.0, "url": None,
     "handle": "trail-cap"},
]

db = SessionFactory()

# Existing local databases were created before StoreType.CUSTOM existed.
db.execute(text("ALTER TYPE storetype ADD VALUE IF NOT EXISTS 'CUSTOM'"))
db.commit()

user = db.query(User).filter(User.email == "merchant@example.com").first()
if not user:
    user = User(first_name="Demo", last_name="Merchant", email="merchant@example.com",
                password=hash_password("e2e-test-password"), is_verified=True)
    db.add(user)
    db.flush()

store = db.query(Store).filter(Store.slug == STORE_SLUG).first()
if not store:
    store = Store(created_by=user.id, slug=STORE_SLUG)
    db.add(store)
store.name = "Bargain Demo Store"
store.type = StoreType.CUSTOM
store.url = "demo.example"
store.store_id = "demo-store-1"
store.access_token = None
store.currency = "USD"
store.money_format = "${{amount}}"
store.timezone = "Europe/Stockholm"
store.active = True
db.flush()

member = (db.query(StoreMember)
          .filter(StoreMember.store_id == store.id, StoreMember.member_id == user.id)
          .first())
if not member:
    db.add(StoreMember(store_id=store.id, member_id=user.id, role="Admin"))

rule = db.query(Rule).filter(Rule.store_id == store.id, Rule.slug == RULE_SLUG).first()
if not rule:
    rule = Rule(store_id=store.id, slug=RULE_SLUG, created_by=user.id)
    db.add(rule)
rule.name = "Demo Rule"
rule.objective = Objective.INCREASE_CONVERSION
rule.scope = Scopes.PRODUCTS
rule.threshold = 10.0
rule.active = True
rule.items = ITEMS
db.commit()
print(f"seeded store {STORE_SLUG}, rule {RULE_SLUG} with {len(ITEMS)} products")
