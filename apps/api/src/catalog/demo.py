"""Demo catalog used by the seeded store, the storefront and the merchant product picker.

Keep this in sync with apps/web/src/data/demo.catalog.ts (same ids, variants, prices and rules).
"""
from typing import Optional, Protocol

DEMO_COLLECTIONS = [
    {
        "handle": "snowboards",
        "title": "Snowboards",
        "description": "Boards built for park laps, powder days and everything between.",
    },
    {
        "handle": "apparel",
        "title": "Apparel",
        "description": "Warm layers and everyday essentials for the mountain and the city.",
    },
    {
        "handle": "accessories",
        "title": "Accessories",
        "description": "The small things that make a day on the mountain better.",
    },
]

DEMO_RULES = [
    {
        "slug": "2664ac42bba148",
        "name": "Everyday deals",
        "threshold": 10.0,
        "note": "Negotiable — up to 10% off",
    },
    {
        "slug": "demo-new-stock",
        "name": "New stock",
        "threshold": 3.0,
        "note": "New arrivals — limited discounts (up to 3% off)",
    },
    {
        "slug": "demo-last-chance",
        "name": "Last chance",
        "threshold": 25.0,
        "note": "Clearance — up to 25% off",
    },
]

DEMO_PRODUCTS = [
    {
        "id": "8941757595961",
        "variantId": "47526031294777",
        "handle": "the-collection-snowboard-hydrogen",
        "title": "The Collection Snowboard: Hydrogen",
        "price": 600.0,
        "collection": "snowboards",
        "ruleSlug": "2664ac42bba148",
    },
    {
        "id": "8941757989177",
        "variantId": "47526031950137",
        "handle": "the-collection-snowboard-liquid",
        "title": "The Collection Snowboard: Liquid",
        "price": 749.95,
        "collection": "snowboards",
        "ruleSlug": "2664ac42bba148",
    },
    {
        "id": "demo-powder-ridge",
        "variantId": "demo-powder-ridge-158",
        "handle": "powder-ridge-158",
        "title": "Powder Ridge 158",
        "price": 520.0,
        "collection": "snowboards",
        "ruleSlug": "demo-new-stock",
    },
    {
        "id": "demo-park-series",
        "variantId": "demo-park-series-152",
        "handle": "park-series-152",
        "title": "Park Series 152",
        "price": 480.0,
        "compareAtPrice": 560.0,
        "collection": "snowboards",
        "ruleSlug": "demo-last-chance",
    },
    {
        "id": "demo-hoodie",
        "variantId": "demo-hoodie-m",
        "handle": "alpine-hoodie",
        "title": "Alpine Hoodie",
        "price": 96.0,
        "compareAtPrice": 120.0,
        "collection": "apparel",
        "ruleSlug": "2664ac42bba148",
    },
    {
        "id": "demo-cap",
        "variantId": "demo-cap-one",
        "handle": "trail-cap",
        "title": "Trail Cap",
        "price": 35.0,
        "collection": "apparel",
        "ruleSlug": "2664ac42bba148",
    },
    {
        "id": "demo-base-layer",
        "variantId": "demo-base-layer-m",
        "handle": "merino-base-layer",
        "title": "Merino Base Layer",
        "price": 85.0,
        "collection": "apparel",
        "ruleSlug": "demo-new-stock",
    },
    {
        "id": "demo-summit-fleece",
        "variantId": "demo-summit-fleece-m",
        "handle": "summit-fleece",
        "title": "Summit Fleece",
        "price": 140.0,
        "compareAtPrice": 175.0,
        "collection": "apparel",
        "ruleSlug": "demo-last-chance",
    },
    {
        "id": "demo-wax-kit",
        "variantId": "demo-wax-kit-one",
        "handle": "board-wax-kit",
        "title": "Board Wax Kit",
        "price": 25.0,
        "collection": "accessories",
        "ruleSlug": "2664ac42bba148",
    },
    {
        "id": "demo-goggles",
        "variantId": "demo-goggles-one",
        "handle": "snow-goggles",
        "title": "Snow Goggles",
        "price": 180.0,
        "compareAtPrice": 220.0,
        "collection": "accessories",
        "ruleSlug": "demo-last-chance",
    },
    {
        "id": "demo-bottle",
        "variantId": "demo-bottle-one",
        "handle": "insulated-bottle",
        "title": "Insulated Bottle",
        "price": 38.0,
        "collection": "accessories",
        "ruleSlug": "demo-new-stock",
    },
]


DEMO_PRODUCT_IMAGES = {
    "8941757595961": "/images/demo/snowboard-hydrogen.svg",
    "8941757989177": "/images/demo/snowboard-liquid.svg",
    "demo-powder-ridge": "/images/demo/powder-ridge.svg",
    "demo-park-series": "/images/demo/park-series.svg",
    "demo-hoodie": "/images/demo/alpine-hoodie.svg",
    "demo-cap": "/images/demo/trail-cap.svg",
    "demo-base-layer": "/images/demo/merino-base-layer.svg",
    "demo-summit-fleece": "/images/demo/summit-fleece.svg",
    "demo-wax-kit": "/images/demo/board-wax-kit.svg",
    "demo-goggles": "/images/demo/snow-goggles.svg",
    "demo-bottle": "/images/demo/insulated-bottle.svg",
}


class CatalogProvider(Protocol):
    def products(self, store_slug: str) -> list:
        ...

    def collections(self, store_slug: str) -> list:
        ...


class DemoCatalogProvider:
    """The in-repo demo products and collections (no external store needed)."""

    def products(self, store_slug: str) -> list:
        return [
            {
                "id": product["id"],
                "title": product["title"],
                "handle": product["handle"],
                "image": {"src": DEMO_PRODUCT_IMAGES[product["id"]]},
                "variants": [
                    {
                        "id": product["variantId"],
                        "product_id": product["id"],
                        "title": "Default Title",
                        "price": product["price"],
                    }
                ],
            }
            for product in DEMO_PRODUCTS
        ]

    def collections(self, store_slug: str) -> list:
        return [
            {
                "id": collection["handle"],
                "title": collection["title"],
                "handle": collection["handle"],
            }
            for collection in DEMO_COLLECTIONS
        ]


def get_catalog_provider() -> CatalogProvider:
    import os

    name = (os.getenv("CATALOG_PROVIDER") or "demo").strip().lower()
    if name == "demo":
        return DemoCatalogProvider()
    raise ValueError(f"CATALOG_PROVIDER must be 'demo' (got {name!r})")
