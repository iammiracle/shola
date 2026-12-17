"""POST .../session/{slug}/checkout/: only for an agreed deal, and idempotent.

Found in the end-to-end run: the widget asks for the checkout again when the shopper reloads the page
after the deal (resume -> session_state agreed -> checkout). The first call deactivates the session, so the
second call used to fail with "Session is not active". Also, checkout on a session with no deal
(truce 0) computed a 100% discount.

The developer flow uses the mock provider; the Shopify provider is tested with a stub `requests` in
integrations/shopify/checkout.py. No database (see test_public_api).
"""
import re

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from integrations.shopify import checkout as shopify_checkout
from negotiator.state import AGREED
from session.actions import SessionAction
from session.checkout import mock_checkout_router
from store.actions import StoreAction

from test_public_api import LIST_PRICE, make_app, make_rule, make_session, make_store

AGREED_PRICE = 102.0


class Resp:
    def __init__(self, status, body):
        self.status_code = status
        self.ok = 200 <= status < 300
        self._body = body

    def json(self):
        return self._body


class StubShopify:
    def __init__(self):
        self.calls = []

    def get(self, url, headers=None, **kw):
        self.calls.append(("GET", url, None))
        m = re.search(r"/variants/(\w+)\.json$", url)
        return Resp(200, {"variant": {"id": m.group(1), "product_id": "p1"}})

    def post(self, url, headers=None, json=None, **kw):
        self.calls.append(("POST", url, json))
        if url.endswith("/price_rules.json"):
            return Resp(201, {"price_rule": {"id": 42}})
        if url.endswith("/discount_codes.json"):
            return Resp(201, {"discount_code": {"code": json["discount_code"]["code"]}})
        if url.endswith("/checkouts.json"):
            n = len([c for c in self.calls if c[1].endswith("/checkouts.json")])
            return Resp(
                201,
                {
                    "checkout": {
                        "token": f"tok{n}",
                        "web_url": f"https://shop.example/checkouts/tok{n}",
                    }
                },
            )
        return Resp(404, {})


@pytest.fixture
def shop(monkeypatch):
    store = make_store()
    rule = make_rule(store)
    session = make_session(store, rule)
    stub = StubShopify()
    monkeypatch.setenv("CHECKOUT_PROVIDER", "shopify")
    monkeypatch.setattr(shopify_checkout, "requests", stub)
    monkeypatch.setattr(StoreAction, "get_store", lambda self, slug: store)
    monkeypatch.setattr(
        SessionAction,
        "get_session",
        lambda self, slug, store_id: session if slug == session.slug else None,
    )
    monkeypatch.setattr(SessionAction, "update_session", lambda self, s: s)
    return {"session": session, "shopify": stub, "client": TestClient(make_app())}


def agree(session, price=AGREED_PRICE):
    session.negotiation_status = AGREED
    session.final_price = price
    session.current_offer = price
    session.truce = price


URL = "/api/v1/bargain/demo-store/session/sess-1/checkout/"


def test_checkout_without_an_agreed_deal_is_409_and_never_calls_shopify(shop):
    resp = shop["client"].post(URL, json={"variant_id": "v1"})
    assert resp.status_code == 409, resp.text
    assert shop["shopify"].calls == []


def test_checkout_discount_matches_the_agreed_price(shop):
    agree(shop["session"])
    resp = shop["client"].post(URL, json={"variant_id": "v1"})
    assert resp.status_code == 200, resp.text
    assert resp.json()["data"]["web_url"] == "https://shop.example/checkouts/tok1"
    price_rule = next(
        c[2] for c in shop["shopify"].calls if c[1].endswith("/price_rules.json")
    )["price_rule"]
    assert price_rule["value"] == pytest.approx(
        -(LIST_PRICE - AGREED_PRICE) / LIST_PRICE * 100
    )
    assert (
        shop["session"].active is False
        and shop["session"].checkout_url == "https://shop.example/checkouts/tok1"
    )


def test_checkout_without_a_variant_uses_the_session_variant(shop):
    agree(shop["session"])
    resp = shop["client"].post(URL, json={})
    assert resp.status_code == 200, resp.text
    assert shop["session"].checkout_url == "https://shop.example/checkouts/tok1"


def test_repeated_checkout_returns_the_same_checkout(shop):
    agree(shop["session"])
    first = shop["client"].post(URL, json={"variant_id": "v1"})
    calls = len(shop["shopify"].calls)
    again = shop["client"].post(
        URL, json={"variant_id": "v1"}
    )  # e.g. after a page reload
    assert again.status_code == 200, again.text
    assert again.json()["data"]["web_url"] == first.json()["data"]["web_url"]
    assert len(shop["shopify"].calls) == calls  # no second discount code


@pytest.mark.parametrize("variant", ["v-other", "nope"])
def test_checkout_for_another_variant_is_400(shop, variant):
    agree(shop["session"])
    resp = shop["client"].post(URL, json={"variant_id": variant})
    assert resp.status_code == 400, resp.text
    assert shop["shopify"].calls == []


def test_checkout_of_a_cancelled_session_is_404(shop):
    shop["session"].active = False
    shop["session"].negotiation_status = "cancelled"
    assert shop["client"].post(URL, json={"variant_id": "v1"}).status_code == 404


def test_mock_checkout_provider_creates_a_local_demo_checkout(shop, monkeypatch):
    monkeypatch.setenv("CHECKOUT_PROVIDER", "mock")
    monkeypatch.setenv("APP_URL", "http://api.example")
    monkeypatch.delenv("PUBLIC_API_URL", raising=False)
    agree(shop["session"])
    resp = shop["client"].post(URL, json={})
    assert resp.status_code == 200, resp.text
    data = resp.json()["data"]
    assert data["web_url"].startswith("http://api.example/demo/checkout?")
    assert "session=sess-1" in data["web_url"] and "price=102.00" in data["web_url"]
    assert data["discount_code"].startswith("SHOLA-")
    assert data["token"] == "mock-sess-1"
    assert shop["shopify"].calls == []  # the mock provider never calls Shopify

    again = shop["client"].post(URL, json={})
    assert again.status_code == 200, again.text
    assert again.json()["data"]["web_url"] == data["web_url"]


def test_demo_checkout_page_renders_without_auth_and_escapes_values():
    app = FastAPI()
    app.include_router(mock_checkout_router)
    client = TestClient(app)
    resp = client.get(
        "/demo/checkout",
        params={"session": "s1", "price": "102.00", "code": "SHOLA-TEST"},
    )
    assert resp.status_code == 200
    assert "Shola demo checkout" in resp.text
    assert "$102.00" in resp.text and "SHOLA-TEST" in resp.text

    escaped = client.get(
        "/demo/checkout", params={"session": "<script>", "price": "1", "code": "x"}
    )
    assert "<script>" not in escaped.text
