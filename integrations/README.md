# Integrations

Optional platform adapters. Nothing in the core product (`apps/api`, `apps/web`, `apps/merchant`,
`apps/widget`) builds or runs from this folder.

| Folder | What it is | Status |
|---|---|---|
| [`shopify/`](shopify) | Shopify app scaffold (React Router 7, Prisma) and theme app embed that loads the Bargain widget | **Parked** — not part of the active product yet |

The API-side Shopify adapter lives in `apps/api/src/integrations/shopify/` (`router.py` for OAuth, billing
and product sync; `checkout.py` for the Shopify checkout provider). It is disabled by default: set
`SHOPIFY_ENABLED=true` (or both `SHOPIFY_API_KEY` and `SHOPIFY_SECRET_KEY`) to mount its routes, and
`CHECKOUT_PROVIDER=shopify` to use it for checkout. The core checkout defaults to the local `mock` provider.
