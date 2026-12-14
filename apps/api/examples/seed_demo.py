"""Seed (or refresh) the local demo store for the widget and the `/demo` storefront.

Creates a merchant, an active custom store and three pricing rules with the products that
`apps/web/src/data/demo.catalog.ts` and `apps/widget/dev/index.html` use
(store f9cb5b906fde46; rules 2664ac42bba148, demo-new-stock, demo-last-chance).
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
from database import SessionFactory  # noqa: E402
from rule.models import Objective, Rule, Scopes  # noqa: E402
from store.models import Store, StoreMember, StoreType  # noqa: E402

STORE_SLUG = "f9cb5b906fde46"

RULES = [
    {
        "slug": "2664ac42bba148",
        "name": "Everyday deals",
        "threshold": 10.0,
        "items": [
            {"product_id": "8941757595961", "variant_id": "47526031294777",
             "name": "The Collection Snowboard: Hydrogen", "price": 600.0, "url": None,
             "handle": "the-collection-snowboard-hydrogen"},
            {"product_id": "8941757989177", "variant_id": "47526031950137",
             "name": "The Collection Snowboard: Liquid", "price": 749.95, "url": None,
             "handle": "the-collection-snowboard-liquid"},
            {"product_id": "demo-hoodie", "variant_id": "demo-hoodie-m",
             "name": "Alpine Hoodie", "price": 96.0, "url": None,
             "handle": "alpine-hoodie"},
            {"product_id": "demo-cap", "variant_id": "demo-cap-one",
             "name": "Trail Cap", "price": 35.0, "url": None,
             "handle": "trail-cap"},
            {"product_id": "demo-wax-kit", "variant_id": "demo-wax-kit-one",
             "name": "Board Wax Kit", "price": 25.0, "url": None,
             "handle": "board-wax-kit"},
        ],
    },
    {
        "slug": "demo-new-stock",
        "name": "New stock",
        "threshold": 3.0,
        "items": [
            {"product_id": "demo-powder-ridge", "variant_id": "demo-powder-ridge-158",
             "name": "Powder Ridge 158", "price": 520.0, "url": None,
             "handle": "powder-ridge-158"},
            {"product_id": "demo-base-layer", "variant_id": "demo-base-layer-m",
             "name": "Merino Base Layer", "price": 85.0, "url": None,
             "handle": "merino-base-layer"},
            {"product_id": "demo-bottle", "variant_id": "demo-bottle-one",
             "name": "Insulated Bottle", "price": 38.0, "url": None,
             "handle": "insulated-bottle"},
        ],
    },
    {
        "slug": "demo-last-chance",
        "name": "Last chance",
        "threshold": 25.0,
        "items": [
            {"product_id": "demo-park-series", "variant_id": "demo-park-series-152",
             "name": "Park Series 152", "price": 480.0, "url": None,
             "handle": "park-series-152"},
            {"product_id": "demo-summit-fleece", "variant_id": "demo-summit-fleece-m",
             "name": "Summit Fleece", "price": 140.0, "url": None,
             "handle": "summit-fleece"},
            {"product_id": "demo-goggles", "variant_id": "demo-goggles-one",
             "name": "Snow Goggles", "price": 180.0, "url": None,
             "handle": "snow-goggles"},
        ],
    },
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

for spec in RULES:
    rule = db.query(Rule).filter(Rule.store_id == store.id, Rule.slug == spec["slug"]).first()
    if not rule:
        rule = Rule(store_id=store.id, slug=spec["slug"], created_by=user.id)
        db.add(rule)
    rule.name = spec["name"]
    rule.objective = Objective.INCREASE_CONVERSION
    rule.scope = Scopes.PRODUCTS
    rule.threshold = spec["threshold"]
    rule.active = True
    rule.items = spec["items"]

db.commit()
print(f"seeded store {STORE_SLUG} with {len(RULES)} rules and "
      f"{sum(len(r['items']) for r in RULES)} products")
