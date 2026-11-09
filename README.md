# Bargain

AI price negotiation for online stores. A shopper chats with a widget on a product page, and an AI negotiator haggles with them. It never goes below the floor price the merchant set. When both sides agree, the shopper gets that price at checkout.

## History

Bargain is built by Miracle Ayodele and Liplan Lekipising. It started as separate repositories and was brought together into this monorepo in November 2026.

## How it fits together

```
shopper ── widget ─────────────┐
                               ▼
merchant ── merchant app ────► api ──► OpenAI
                               ▲   (negotiator module)
Shopify store ── shopify app ──┘

visitor ── site (marketing) ──► links to the merchant app
```

| Folder | What it is | Stack | Serves |
|---|---|---|---|
| [`apps/api`](apps/api) | The backend: users, stores, Shopify OAuth and billing, pricing rules, bargain sessions and the negotiator (`src/negotiator`) | Python 3.13, FastAPI, SQLAlchemy 2.1, Postgres, OpenAI, Redis (optional) | `api.trybargain.co` |
| [`apps/site`](apps/site) | Marketing site: home, FAQ, privacy policy | Astro 7, shadcn/ui on Base UI, Tailwind 4 | `trybargain.co` |
| [`apps/merchant`](apps/merchant) | Merchant app: login, store picker, overview, bargains, pricing rules, settings | TanStack Start (React 19, Vite) as a static SPA, shadcn/ui on Base UI, Tailwind 4 | `app.trybargain.co` |
| [`apps/widget`](apps/widget) | The chat widget shoppers see (`widget/`, Preact) plus a small Express server that serves `public/bargain-widget.js` | Preact 11, webpack 5, Tailwind 4, Express 5 | product pages |
| [`apps/shopify`](apps/shopify) | Shopify app: install flow, connects the store to the api, adds the widget through a theme extension | Shopify's React Router 7 app template, Polaris web components, Prisma 6 | Shopify admin |

## Run locally

Each app reads a `.env` in its own folder. Copy that folder's `.env.example` to `.env` and fill it in. The `.env` files are git-ignored.

```bash
cd apps/api && pip install -r requirements.txt && cd src && uvicorn main:app --reload
```

```bash
cd apps/merchant && npm install && npm run dev
```

```bash
cd apps/site && npm install && npm run dev
```

```bash
cd apps/widget/widget && npm install && npm start
```

```bash
cd apps/shopify && npm install && npx prisma generate && npm run dev
```

- The api needs Postgres (`DB_*`), two random secrets (`ACCESS_SECRET_KEY`, `REFRESH_SECRET_KEY`) and `OPENAI_SECRET_KEY`. It refuses to start without the secrets.
- Set the api's `FRONTEND_URL` to the merchant app's root (for example `https://app.trybargain.co`). After a Shopify install or login, the api sends merchants to `FRONTEND_URL/?token=…`.
- Node 22.18 or newer is needed for the merchant app, the site, the widget build and the Shopify app.

## Before deploying

- The site and the merchant app are both static builds. Any static host works (Vercel, Netlify, Cloudflare Pages). For the merchant app, unknown paths must fall back to `index.html`.
- The old deployments were `api.trybargain.co` (earlier `bargain-api.onrender.com`) and a Heroku app for the widget. Those URLs are still hardcoded in the widget (`loader.ts`, `apiClient.ts`, `chat.tsx`) and the Shopify app. Search for `onrender.com` and `herokuapp.com` and switch them to config.

## License

Copyright (c) 2023-2026 Miracle Ayodele. All rights reserved. See [LICENSE](LICENSE).
