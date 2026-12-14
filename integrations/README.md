# Integrations

Optional platform adapters. Nothing in the core product (`apps/api`, `apps/web`, `apps/merchant`,
`apps/widget`) builds or runs from this folder.

| Folder | What it is | Status |
|---|---|---|
| [`shopify/`](shopify) | Shopify app scaffold (React Router 7, Prisma) and theme app embed that loads the Bargain widget | **Parked** — not part of the active product yet |

The Shopify-related API routes (`apps/api/src/store/shopify_router.py` and the checkout path in
`apps/api/src/session/router.py`) are still in the API; move them behind a checkout/provider interface
before resuming Shopify work.
