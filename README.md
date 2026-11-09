# Bargain

AI price negotiation for online stores. A shopper chats with a widget on a product page, and an AI negotiator haggles with them. It never goes below the floor price the merchant set. When both sides agree, the shopper gets that price at checkout.

This repo combines the old Bargain repos, which lived separately on Bitbucket and GitHub. Each app keeps its full commit history.

## How it fits together

```
shopper ── widget ──────► api ──► negotiator ──► OpenAI
                           ▲
merchant ── dashboard ─────┘
Shopify store ── shopify app ──► api
```

| Folder | What it is | Stack | Run locally |
|---|---|---|---|
| [`apps/api`](apps/api) | Core backend: users, stores, Shopify OAuth and billing, bargain sessions, pricing rules | FastAPI, Postgres, Redis (optional) | `cd apps/api && pip install -r requirements.txt && cd src && uvicorn main:app --reload` |
| [`apps/dashboard`](apps/dashboard) | Merchant dashboard: sign in, set prices and rules, see sessions | Next.js, Tailwind, Sentry | `cd apps/dashboard && npm install && npm run dev` |
| [`apps/website`](apps/website) | Marketing site | Next.js, Tailwind | `cd apps/website && npm install && npm run dev` |
| [`apps/widget`](apps/widget) | Shopper chat widget (`widget/`, Preact) plus a small Express server that serves `public/bargain-widget.js` | Preact, webpack, Express | `cd apps/widget/widget && npm install && npm start` |
| [`apps/shopify`](apps/shopify) | Shopify app: install flow, connects the store to the API, injects the widget | Remix, Polaris, Prisma | `cd apps/shopify && npm install && npm run dev` |

## Configuration

Each app reads its settings from a `.env` file in its own folder. Copy that folder's `.env.example` to `.env` and fill in the values. The `.env` files are git-ignored, so never commit one.

The old deployments used these URLs. They are probably no longer live.
- api: `api.trybargain.co` (earlier `bargain-api.onrender.com`)
- negotiator: `bargain-model-api.onrender.com`
- dashboard: `app.trybargain.co`
- website: `trybargain.co`
- widget: served from a Heroku app

Some of these URLs are hardcoded in the widget, the Shopify app and the website. Search for `trybargain.co`, `onrender.com` and `herokuapp.com` before deploying anywhere new.
