"""Public (shopper-facing) HTTP endpoints: unknown stores are 404, and no floor price ever leaks.

No database: the routers are mounted on a bare FastAPI app, `get_db` yields a stub session whose queries
find nothing, and the data-access methods that should find something are patched to return transient ORM
objects. The services, routers and response models are the real ones.
"""
from datetime import datetime, timezone

import pytest
from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

from auth.models import User
from negotiator import engine
from negotiator.state import Analysis
from rule.actions import RuleAction
from rule.models import Rule, Scopes
from rule.router import rule_router
from session import negotiation
from session.actions import SessionAction
from session.models import RuleSession
from session.router import session_router
from store import access_right
from store.actions import StoreAction
from store.models import Store
from integrations.shopify.router import shopify_router
from database import get_db


class StubAnalysisLLM:
    """Scripted LLM so REST tests never call OpenRouter."""

    name = "openrouter"

    async def analyze(self, customer_message, last_ai_message, usage=None):
        return Analysis(intent="negotiate", price_requested=20)

    async def stream_reply(self, request):
        yield "I can do a little better, but not that low."


LIST_PRICE = 120.0
THRESHOLD = 25.0  # percent off the list price the merchant allows
FLOOR = LIST_PRICE * (1 - THRESHOLD / 100)  # 90.0
FLOOR_KEYS = {
    "threshold",
    "minimum_price",
    "minimumPrice",
    "floor",
    "floor_price",
    "floorPrice",
    "min_price",
}


class EmptyQuery:
    """Every lookup finds nothing (an unknown store, session, rule)."""

    def filter(self, *a, **k):
        return self

    order_by = filter

    def first(self):
        return None

    def all(self):
        return []

    def count(self):
        return 0


class StubDB:
    def query(self, *a):
        return EmptyQuery()

    def add(self, obj):
        pass

    def commit(self):
        pass

    def refresh(self, obj):
        pass

    def rollback(self):
        pass

    def close(self):
        pass


def make_app():
    app = FastAPI()
    for router in (shopify_router, session_router, rule_router):
        app.include_router(router)
    app.dependency_overrides[get_db] = lambda: StubDB()
    return app


@pytest.fixture
def client():
    return TestClient(make_app())


def make_store():
    creator = User(
        id=7, first_name="Mira", last_name="Owner", email="owner@example.com"
    )
    return Store(
        id=1,
        name="Demo Store",
        slug="demo-store",
        store_id="555",
        url="demo.myshopify.com",
        active=True,
        currency="USD",
        money_format="${{amount}}",
        creator=creator,
        created_by=7,
        access_token="dummy-token",
        timezone="Europe/Stockholm",
    )


def make_rule(store):
    return Rule(
        id=3,
        name="Spring",
        slug="spring-rule",
        scope=Scopes.PRODUCTS,
        threshold=THRESHOLD,
        active=True,
        objective=None,
        store=store,
        store_id=store.id,
        created_by=7,
        creator=store.creator,
        date_updated=datetime.now(timezone.utc),
        items=[
            {
                "product_id": "p1",
                "variant_id": "v1",
                "name": "Trail Shoe",
                "price": LIST_PRICE,
                "url": "https://demo.example/shoe",
                "handle": "trail-shoe",
            }
        ],
    )


def make_session(store, rule, *, old_bot=False):
    """A session as the service creates it; `old_bot` adds the pre-engine system prompt with the floor in it."""
    session = RuleSession(
        id=11,
        slug="sess-1",
        truce=0,
        active=True,
        store=store,
        store_id=store.id,
        rule=rule,
        rule_id=rule.id,
        item={
            "item_name": "Trail Shoe",
            "item_url": None,
            "retail_price": LIST_PRICE,
            "minimum_price": FLOOR,
        },
        product_id="p1",
        variant_id="v1",
    )
    product = negotiation.product_for(session)
    session.chats = negotiation.initial_chats(product)
    if old_bot:
        session.chats[0] = negotiation.chat(
            "system", f"Never go below {FLOOR:.2f}. Minimum price: {FLOOR}."
        )
    for key, value in negotiation.initial_columns(product).items():
        setattr(session, key, value)
    return session


def floor_leaks(value, path="$"):
    """Paths in a JSON value that carry a floor field, or the floor amount itself."""
    found = []
    if isinstance(value, dict):
        for key, item in value.items():
            if key in FLOOR_KEYS:
                found.append(f"{path}.{key}")
            found += floor_leaks(item, f"{path}.{key}")
    elif isinstance(value, list):
        for i, item in enumerate(value):
            found += floor_leaks(item, f"{path}[{i}]")
    elif (
        isinstance(value, (int, float))
        and not isinstance(value, bool)
        and value == FLOOR
    ):
        found.append(f"{path}={value}")
    elif isinstance(value, str) and ("90.00" in value or "90.0" in value.split()):
        found.append(f"{path} mentions the floor")
    return found


@pytest.fixture
def known(monkeypatch):
    """A store with an active rule and one session, served by the patched data-access methods."""
    store = make_store()
    rule = make_rule(store)
    data = {
        "store": store,
        "rule": rule,
        "session": make_session(store, rule, old_bot=True),
    }
    monkeypatch.setattr(
        StoreAction,
        "get_store",
        lambda self, slug: store
        if slug == store.slug
        else StoreAction_get_store(self, slug),
    )
    monkeypatch.setattr(
        StoreAction,
        "get_by_platform_id",
        lambda self, sid: store if str(sid) == store.store_id else None,
    )
    monkeypatch.setattr(
        RuleAction,
        "get_rule",
        lambda self, slug, store_id: rule if slug == rule.slug else None,
    )
    monkeypatch.setattr(
        RuleAction,
        "get_rule_by_product",
        lambda self, pid, vid, store_id: [rule] if pid == "p1" else [],
    )
    monkeypatch.setattr(
        SessionAction,
        "get_session",
        lambda self, slug, store_id: data["session"]
        if slug == data["session"].slug
        else None,
    )
    monkeypatch.setattr(SessionAction, "update_session", lambda self, s: s)

    def create(self, session):
        session.id = 12
        session.rule = rule  # loaded by the relationship after a real commit
        data["session"] = session
        return session

    monkeypatch.setattr(SessionAction, "create_session_obj", create)
    return data


StoreAction_get_store = StoreAction.get_store


# ---- unknown store -> 404 -------------------------------------------------------------------------------


def test_store_action_get_store_unknown_slug_is_404():
    with pytest.raises(HTTPException) as exc:
        StoreAction(StubDB()).get_store("no-such-store")
    assert exc.value.status_code == 404


@pytest.mark.parametrize(
    "method, path, body",
    [
        ("get", "/api/v1/bargain/nope/session/abc/", None),
        (
            "post",
            "/api/v1/bargain/nope/session/create/",
            {"rule_slug": "r", "product_id": "p1", "variant_id": "v1"},
        ),
        (
            "patch",
            "/api/v1/bargain/nope/session/abc/update/",
            {"chats": [{"role": "user", "content": "hi"}]},
        ),
        ("post", "/api/v1/bargain/nope/session/abc/checkout/", {"variant_id": "v1"}),
        ("get", "/api/v1/store/shopify/rules?shopify_id=999&product_id=p1", None),
    ],
)
def test_public_endpoints_unknown_store_is_404(client, method, path, body):
    resp = (
        getattr(client, method)(path, json=body)
        if body is not None
        else getattr(client, method)(path)
    )
    assert resp.status_code == 404, resp.text


def test_unknown_session_in_known_store_is_404(client, known):
    assert client.get("/api/v1/bargain/demo-store/session/missing/").status_code == 404
    assert (
        client.post(
            "/api/v1/bargain/demo-store/session/missing/checkout/",
            json={"variant_id": "v1"},
        ).status_code
        == 404
    )


# ---- no floor in shopper-facing responses -----------------------------------------------------------------


def test_shopify_rules_has_no_floor_but_keeps_what_the_widget_needs(client, known):
    resp = client.get(
        "/api/v1/store/shopify/rules", params={"shopify_id": "555", "product_id": "p1"}
    )
    assert resp.status_code == 200, resp.text
    body = resp.json()
    assert floor_leaks(body) == []
    data = body["data"]
    # the theme extension reads items, slug and store.store_id / store.slug
    assert data["slug"] == "spring-rule"
    assert data["store"] == {
        "name": "Demo Store",
        "slug": "demo-store",
        "store_id": "555",
    }
    assert (
        data["items"][0]["product_id"] == "p1"
        and data["items"][0]["price"] == LIST_PRICE
    )
    assert "creator" not in data and "owner@example.com" not in resp.text


def test_rest_session_create_get_update_have_no_floor(client, known, monkeypatch):
    monkeypatch.setattr(engine, "get_llm", lambda: StubAnalysisLLM())
    created = client.post(
        "/api/v1/bargain/demo-store/session/create/",
        json={"rule_slug": "spring-rule", "product_id": "p1", "variant_id": "v1"},
    )
    assert created.status_code == 201, created.text
    assert floor_leaks(created.json()) == []
    assert created.json()["data"]["item"] == {
        "item_name": "Trail Shoe",
        "item_url": "https://demo.example/shoe",
        "retail_price": LIST_PRICE,
    }
    assert created.json()["data"]["rule"]["items"][0]["price"] == LIST_PRICE
    assert (
        created.json()["data"]["currency"] == "USD"
    )  # the REST fallback widget formats prices with it
    slug = created.json()["data"]["slug"]

    fetched = client.get(f"/api/v1/bargain/demo-store/session/{slug}/")
    assert fetched.status_code == 200 and floor_leaks(fetched.json()) == []

    # a lowball offer: the engine concedes towards the floor but the response must not reveal it
    updated = client.patch(
        f"/api/v1/bargain/demo-store/session/{slug}/update/",
        json={"chats": [{"role": "user", "content": "I'll pay $20"}]},
    )
    assert updated.status_code == 200, updated.text
    assert floor_leaks(updated.json()) == []
    assert updated.json()["data"]["current_offer"] < LIST_PRICE


def test_rest_session_create_without_variant_uses_the_first_rule_item(client, known):
    created = client.post(
        "/api/v1/bargain/demo-store/session/create/",
        json={"rule_slug": "spring-rule", "product_id": "p1"},
    )
    assert created.status_code == 201, created.text
    data = created.json()["data"]
    assert data["variant_id"] == "v1"
    assert data["current_offer"] == LIST_PRICE


def test_old_bot_session_system_prompt_is_blanked(client, known):
    resp = client.get("/api/v1/bargain/demo-store/session/sess-1/")
    assert resp.status_code == 200
    assert floor_leaks(resp.json()) == []
    assert resp.json()["data"]["chats"][0] == {"role": "system", "content": ""}


# ---- merchant (authenticated) endpoints keep the floor ----------------------------------------------------


def test_merchant_endpoints_keep_threshold_and_minimum_price(known):
    app = make_app()
    app.dependency_overrides[access_right.member_of_store] = lambda: known[
        "store"
    ].creator
    merchant = TestClient(app)

    rule = merchant.get("/api/v1/bargain/demo-store/rule/spring-rule/")
    assert rule.status_code == 200, rule.text
    assert rule.json()["data"]["threshold"] == THRESHOLD

    StoreSessions = SessionAction.store_session_count_data
    try:
        SessionAction.store_session_count_data = lambda self, store_id: (
            [known["session"]],
            1,
        )
        known["session"].date_created = datetime.now(timezone.utc)
        sessions = merchant.get("/api/v1/bargain/demo-store/sessions/")
    finally:
        SessionAction.store_session_count_data = StoreSessions
    assert sessions.status_code == 200, sessions.text
    data = sessions.json()["data"][0]
    assert data["item"]["minimum_price"] == FLOOR
    assert data["rule"]["threshold"] == THRESHOLD
