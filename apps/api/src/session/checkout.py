"""Checkout providers for agreed deals.

The session checkout endpoint delegates the actual checkout creation to a provider selected by
`CHECKOUT_PROVIDER`: `mock` (the default — returns a local demo checkout page, no external service) or
`shopify` (the optional adapter in `integrations/shopify/checkout.py`).
"""
import html
import os
from typing import Optional, Protocol

from fastapi import APIRouter, HTTPException, status
from fastapi.responses import HTMLResponse

from utils.slugger import slug_gen


class CheckoutProvider(Protocol):
    async def create_checkout(
        self,
        *,
        session,
        store: dict,
        variant_id: Optional[str],
        discount_percent: float,
    ) -> dict:
        """Create a checkout for the session and return {web_url, token, discount_code}."""
        ...


def calculate_truce(session, variant_id: Optional[str]) -> float:
    """Discount in percent off the variant's list price that brings it down to the agreed price."""
    variant_id = str(variant_id or session.variant_id or "")
    if variant_id and session.variant_id and str(session.variant_id) != variant_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This variant is not part of the deal",
        )
    items = [
        x for x in (session.rule.items or []) if str(x.get("variant_id")) == variant_id
    ]
    if not items or not items[-1].get("price"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="This variant is not part of the deal",
        )
    price = items[-1].get("price")
    return ((price - session.truce) / price) * 100


class MockCheckoutProvider:
    """Local stand-in for a real checkout: returns a URL to the API's demo checkout page."""

    async def create_checkout(
        self, *, session, store: dict, variant_id, discount_percent: float
    ) -> dict:
        code = f"SHOLA-{slug_gen()[:8].upper()}"
        base = (
            os.getenv("PUBLIC_API_URL")
            or os.getenv("APP_URL")
            or "http://localhost:8000"
        ).rstrip("/")
        url = f"{base}/demo/checkout?session={session.slug}&price={float(session.truce):.2f}&code={code}"
        return {"web_url": url, "token": f"mock-{session.slug}", "discount_code": code}


def get_checkout_provider() -> CheckoutProvider:
    name = (os.getenv("CHECKOUT_PROVIDER") or "mock").strip().lower()
    if name == "mock":
        return MockCheckoutProvider()
    if name == "shopify":
        from integrations.shopify.checkout import ShopifyCheckoutProvider

        return ShopifyCheckoutProvider()
    raise ValueError(f"CHECKOUT_PROVIDER must be 'mock' or 'shopify' (got {name!r})")


mock_checkout_router = APIRouter(tags=["Checkout"])


@mock_checkout_router.get("/demo/checkout", response_class=HTMLResponse)
def demo_checkout(session: str = "", price: str = "", code: str = ""):
    """Tiny local stand-in page for the mock checkout provider (no real payment)."""
    session = html.escape(session[:64])
    price = html.escape(price[:32])
    code = html.escape(code[:64])
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Shola demo checkout</title>
<style>
body {{ font-family: system-ui, sans-serif; max-width: 520px; margin: 48px auto; padding: 0 20px; color: #1f2937; }}
.card {{ border: 1px solid #e5e7eb; border-radius: 12px; padding: 28px; }}
code {{ background: #f3f4f6; padding: 2px 6px; border-radius: 4px; }}
.ok {{ color: #047857; font-weight: 700; }}
</style>
</head>
<body>
<div class="card">
<h1>Shola demo checkout</h1>
<p class="ok">Deal agreed!</p>
<p>Session: <code>{session}</code></p>
<p>Your price: <strong>${price}</strong></p>
<p>Discount code: <code>{code}</code></p>
<p>This is a local stand-in for a real checkout. No payment is taken.</p>
</div>
</body>
</html>"""
