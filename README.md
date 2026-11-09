# Bargain

AI price negotiation for online stores. A shopper chats with a widget on a product page, and an AI negotiator haggles with them. It never goes below the floor price the merchant set. When both sides agree, the shopper gets that price at checkout.

This repo combines the old Bargain repos, which lived separately on Bitbucket and GitHub, and keeps their commit history.

## How it fits together

```
shopper ── widget ───────────────┐
                                 ▼
merchant ── web (/dashboard) ──► api ──► OpenAI
                                 ▲   (negotiator module)
Shopify store ── shopify app ────┘
```

| Folder | What it is | Stack |
|---|---|---|
| [`apps/api`](apps/api) | The backend: users, stores, Shopify OAuth and billing, pricing rules, bargain sessions and the **negotiator** (`src/negotiator`), which writes each AI reply and works out the agreed price | FastAPI, Postgres, OpenAI, Redis (optional) |
| [`apps/web`](apps/web) | The browser app: the marketing site at `/` and the merchant **dashboard** feature at `/dashboard` (login at `/auth`) | Next.js 14, Tailwind, Sentry |
| [`apps/widget`](apps/widget) | The chat widget shoppers see (`widget/`, Preact) plus a small Express server that serves `public/bargain-widget.js` | Preact, webpack, Express |
| [`apps/shopify`](apps/shopify) | Shopify app: install flow, connects the store to the api, injects the widget | Remix, Polaris, Prisma |

## Run locally

Each app reads a `.env` in its own folder. Copy that folder's `.env.example` to `.env` and fill it in. The `.env` files are git-ignored.

```bash
cd apps/api && pip install -r requirements.txt && cd src && uvicorn main:app --reload
```

```bash
cd apps/web && npm install && npm run dev
```

```bash
cd apps/widget/widget && npm install && npm start
```

```bash
cd apps/shopify && npm install && npm run dev
```

The api needs Postgres (`DB_*` settings) and `OPENAI_SECRET_KEY`. It starts without the key, but negotiation fails until one is set.

## Before deploying

The old deployments were `api.trybargain.co` (earlier `bargain-api.onrender.com`), `app.trybargain.co` (the dashboard, now `/dashboard` on the web app), `trybargain.co`, and a Heroku app for the widget. Those URLs are still hardcoded in the widget (`loader.ts`, `apiClient.ts`, `chat.tsx`) and the Shopify app. Search for `trybargain.co`, `onrender.com` and `herokuapp.com` and switch them to config.
