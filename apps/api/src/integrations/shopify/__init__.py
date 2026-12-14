"""Optional Shopify adapter: OAuth, billing, product sync, theme-extension rule lookup and checkout.

The core API does not import Shopify code by default. Enable this integration with
`SHOPIFY_ENABLED=true` (or by setting both `SHOPIFY_API_KEY` and `SHOPIFY_SECRET_KEY`), and use
`CHECKOUT_PROVIDER=shopify` to create real Shopify checkouts.
"""
import os


def shopify_enabled() -> bool:
    value = (os.getenv("SHOPIFY_ENABLED") or "").strip().lower()
    if value in ("1", "true", "yes", "on"):
        return True
    if value in ("0", "false", "no", "off"):
        return False
    return bool(os.getenv("SHOPIFY_API_KEY") and os.getenv("SHOPIFY_SECRET_KEY"))
