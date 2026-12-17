"""Merchant catalog endpoints: the demo products and collections the rule picker uses."""
from fastapi import FastAPI
from fastapi.testclient import TestClient

from auth.models import User
from catalog.router import catalog_router
from store import access_right

app = FastAPI()
app.include_router(catalog_router)
app.dependency_overrides[access_right.member_of_store] = lambda: User(
    id=7, first_name="Mira", last_name="Owner", email="owner@example.com"
)
client = TestClient(app)


def test_products_catalog_matches_the_demo_store():
    resp = client.get("/api/v1/store/demo-store/products/")
    assert resp.status_code == 200, resp.text
    data = resp.json()["data"]
    assert len(data) == 11
    hoodie = next(product for product in data if product["id"] == "demo-hoodie")
    assert hoodie["title"] == "Alpine Hoodie"
    assert hoodie["handle"] == "alpine-hoodie"
    assert hoodie["image"] == {"src": "/images/demo/alpine-hoodie.svg"}
    assert hoodie["variants"] == [
        {
            "id": "demo-hoodie-m",
            "product_id": "demo-hoodie",
            "title": "Default Title",
            "price": 96.0,
        }
    ]
    snowboard = next(product for product in data if product["id"] == "8941757595961")
    assert snowboard["variants"][0]["price"] == 600.0


def test_collections_catalog_matches_the_demo_store():
    resp = client.get("/api/v1/store/demo-store/collections/")
    assert resp.status_code == 200, resp.text
    data = resp.json()["data"]
    assert [collection["handle"] for collection in data] == [
        "snowboards",
        "apparel",
        "accessories",
    ]
    assert data[0]["title"] == "Snowboards"
