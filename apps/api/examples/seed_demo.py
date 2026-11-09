"""Seed a local database for trying the widget: a merchant, an active Shopify store and an active rule with
the two products that apps/widget/widget/dev/index.html uses (store f9cb5b906fde46, rule 2664ac42bba148,
list prices 600.00 and 749.95, threshold 10%).

    cd apps/api/src && ../.venv/bin/python ../examples/seed_demo.py

Run it once the API has started against the database (it creates the tables). The merchant's password is
a throwaway test value for local use only.
"""
import os
import sys

sys.path.insert(0, os.getcwd())

from auth.models import User  # noqa: E402
from database import SessionFactory  # noqa: E402
from rule.models import Objective, Rule, Scopes  # noqa: E402
from store.models import Store, StoreMember, StoreType  # noqa: E402
from utils.db_utils import hash_password  # noqa: E402

db = SessionFactory()
if db.query(Store).filter(Store.slug == "f9cb5b906fde46").first():
    print("already seeded")
    sys.exit(0)

user = User(first_name="Demo", last_name="Merchant", email="merchant@example.com",
            password=hash_password("e2e-test-password"), is_verified=True)
db.add(user)
db.flush()
store = Store(name="Quickstart (3130de83)", type=StoreType.SHOPIFY, url="demo-shop.myshopify.com",
              store_id="84859683129", access_token="dummy-token", slug="f9cb5b906fde46", created_by=user.id,
              timezone="Europe/Stockholm", currency="USD", money_format="${{amount}}", active=True)
db.add(store)
db.flush()
db.add(StoreMember(store_id=store.id, member_id=user.id, role="Admin"))
db.add(Rule(name="TEST RULE", objective=Objective.INCREASE_CONVERSION, slug="2664ac42bba148", scope=Scopes.PRODUCTS,
            threshold=10.0, active=True, store_id=store.id, created_by=user.id, items=[
                {"product_id": "8941757595961", "variant_id": "47526031294777",
                 "name": "The Collection Snowboard: Hydrogen", "price": 600.0, "url": None,
                 "handle": "the-collection-snowboard-hydrogen"},
                {"product_id": "8941757989177", "variant_id": "47526031950137",
                 "name": "The Collection Snowboard: Liquid", "price": 749.95, "url": None,
                 "handle": "the-collection-snowboard-liquid"},
            ]))
db.commit()
print("seeded store f9cb5b906fde46, rule 2664ac42bba148")
