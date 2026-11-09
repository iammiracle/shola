# web

One Next.js app for everything in the browser.

| Route | Feature | Code |
|---|---|---|
| `/`, `/faq`, `/privacy-policy` | Marketing site | `src/app/(marketing)` |
| `/auth/login`, `/auth/signup`, `/auth/forgot-password` | Merchant sign-in | `src/app/(dashboard)/auth` |
| `/dashboard`, `/dashboard/[store]/…` | Merchant dashboard: stores, bargain sessions, pricing rules, settings | pages in `src/app/(dashboard)/dashboard`, shared code (stores, components, utils) in `src/features/dashboard` |

The two route groups have their own root layouts. Marketing uses Inter and Vercel Analytics. The dashboard uses DM Sans, toasts and a top loading bar. Moving between them does a full page load, so their global CSS never mixes.

## Run

```bash
cp .env.example .env   # NEXT_PUBLIC_API (the api's /api/v1/ base URL), NEXT_PUBLIC_SENTRY_DSN
npm install
npm run dev
```

`npm run build` uploads source maps to Sentry only when `SENTRY_AUTH_TOKEN` is set.
