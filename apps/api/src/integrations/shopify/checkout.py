"""Shopify checkout provider.

Creates a one-time percentage price rule, discount code and Shopify checkout for an agreed deal.
Used only when `CHECKOUT_PROVIDER=shopify`; the core API defaults to the mock provider.
"""
import os
from datetime import datetime, timedelta

import pytz
import requests
from fastapi import HTTPException, status

from utils.slugger import slug_gen


def _admin_url(shop_url: str, path: str) -> str:
    version = os.getenv("SHOPIFY_API_VERSION") or "2026-10"
    return f"https://{shop_url}/admin/api/{version}/{path}"


class ShopifyCheckoutProvider:
    async def create_checkout(
        self, *, session, store: dict, variant_id, discount_percent: float
    ) -> dict:
        variant_id = variant_id or session.variant_id
        if not variant_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This variant is not part of the deal",
            )
        shop_url = store["url"]
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "X-Shopify-Access-Token": store["access_token"],
        }
        variant = await get_variant_details(shop_url, headers, variant_id)
        discount = await apply_discount(
            store,
            product_id=variant.get("product_id"),
            discount_percent=discount_percent,
        )
        if not discount:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Checkout Failed"
            )
        checkout = await create_checkout(shop_url, headers, discount, variant)
        return {**checkout, "discount_code": discount.get("code")}


async def create_checkout(
    shop_url: str, headers: dict, discount_vals: dict, variant: dict
) -> dict:
    data = {
        "checkout": {
            "discount_code": discount_vals.get("code"),
            "line_items": [{"variant_id": variant.get("id"), "quantity": 1}],
        }
    }
    return await get_or_create_checkout(shop_url, headers, data)


async def get_variant_details(shop_url: str, headers: dict, variant_id) -> dict:
    response = requests.get(
        _admin_url(shop_url, f"variants/{variant_id}.json"), headers=headers
    )
    if response.ok:
        return response.json()["variant"]
    raise HTTPException(status_code=404, detail="Product Variant not found on shopify")


async def get_or_create_checkout(shop_url: str, headers: dict, data: dict) -> dict:
    response = requests.post(
        _admin_url(shop_url, "checkouts.json"), headers=headers, json=data
    )
    if response.status_code not in (200, 201):
        raise HTTPException(status_code=400, detail="Failed to create/update checkout")
    return response.json()["checkout"]


async def apply_discount(
    store: dict, product_id, discount_percent: float
) -> dict | bool:
    shop_url = store["url"]
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": store["access_token"],
    }
    timezone = (
        pytz.timezone(store["timezone"])
        if store.get("timezone")
        else pytz.timezone("Europe/Stockholm")
    )
    disc_code = slug_gen()[:10]
    price_rule_data = {
        "price_rule": {
            "title": f"bargain_deal_{disc_code}",
            "target_type": "line_item",
            "target_selection": "entitled",
            "allocation_method": "across",
            "value_type": "percentage",
            "value": -(discount_percent),
            "customer_selection": "all",
            "usage_limit": 1,
            "entitled_product_ids": [product_id],
            "starts_at": datetime.now(timezone).strftime("%Y-%m-%dT%H:%M:%S%z"),
            "ends_at": (datetime.now(timezone) + timedelta(hours=1)).strftime(
                "%Y-%m-%dT%H:%M:%S%z"
            ),
        }
    }
    price_rule_response = requests.post(
        _admin_url(shop_url, "price_rules.json"), headers=headers, json=price_rule_data
    )
    if price_rule_response.status_code not in (200, 201):
        return False
    price_rule = price_rule_response.json()["price_rule"]
    discount_code_response = requests.post(
        _admin_url(shop_url, f"price_rules/{price_rule['id']}/discount_codes.json"),
        headers=headers,
        json={"discount_code": {"code": f"bargain_deal_{disc_code}"}},
    )
    if discount_code_response.ok:
        return discount_code_response.json()["discount_code"]
    return False
