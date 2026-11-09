# Bargain

AI price negotiation for online stores. A shopper chats with a widget on a product page, and an AI negotiator haggles with them. It never goes below the floor price the merchant set. When both sides agree, the shopper gets that price at checkout.

## History

Bargain is built by Miracle Ayodele and Liplan Lekipising. It started as separate repositories and was brought together into this monorepo in November 2026.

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
| [`apps/api`](apps/api) | The backend: users, stores, Shopify OAuth and billing, pricing rules, bargain sessions and the **negotiator** (`src/negotiator`), which writes each AI reply and works out the agreed price | Python 3.13, FastAPI, SQLAlchemy 2.1, Postgres, OpenAI, Redis (optional) |
| [`apps/web`](apps/web) | The browser app: the marketing site at `/` and the merchant **dashboard** feature at `/dashboard` (login at `/auth`) | TanStack Start (React 19, Vite), shadcn/ui on Base UI, Tailwind 4 |
| [`apps/widget`](apps/widget) | The chat widget shoppers see (`widget/`, Preact) plus a small Express server that serves `public/bargain-widget.js` | Preact 11, webpack 5, Tailwind 4, Express 5 |
| [`apps/shopify`](apps/shopify) | Shopify app: install flow, connects the store to the api, injects the widget | Shopify's React Router 7 app template, Polaris web components, Prisma 6 |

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
cd apps/shopify && npm install && npx prisma generate && npm run dev
```

Node 22.18 or newer is needed for the web app, the widget build and the Shopify app.

The api needs Postgres (`DB_*` settings) and `OPENAI_SECRET_KEY`. It starts without the key, but negotiation fails until one is set.

## Before deploying

The old deployments were `api.trybargain.co` (earlier `bargain-api.onrender.com`), `app.trybargain.co` (the dashboard, now `/dashboard` on the web app), `trybargain.co`, and a Heroku app for the widget. Those URLs are still hardcoded in the widget (`loader.ts`, `apiClient.ts`, `chat.tsx`) and the Shopify app. Search for `trybargain.co`, `onrender.com` and `herokuapp.com` and switch them to config.

The web app is TanStack Start, so it needs a server host: Node by default, or a Vercel, Netlify or Cloudflare preset. See `apps/web/README.md`.
