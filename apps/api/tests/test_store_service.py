"""The merchant's store list (GET /api/v1/stores/): `type` is the plain value ("shopify").

It used to be str(StoreType.SHOPIFY) == "StoreType.SHOPIFY", so the merchant app couldn't tell a Shopify
store from another one (the rule page's embed snippet says Shopify stores don't need it)."""
from rule.models import (
    Rule,
)  # noqa: F401  (registers the mappers the store's relationships need)
from session.models import RuleSession  # noqa: F401
from store.actions import StoreAction
from store.models import StoreType
from store.service import StoreService

from test_public_api import StubDB, make_store


def test_user_store_list_has_plain_store_type(monkeypatch):
    store = make_store()
    store.type = StoreType.SHOPIFY
    monkeypatch.delenv("REDIS_URL", raising=False)
    monkeypatch.setattr(
        StoreAction, "user_store_count_data", lambda self, user_id: ([store], 1)
    )
    data = StoreService(StubDB()).get_user_store(7)["data"]
    assert data[0]["type"] == "shopify"
    assert data[0]["slug"] == "demo-store" and data[0]["active"] == "True"
