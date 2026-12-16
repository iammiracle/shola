# Bargain

AI price negotiation for online stores. A shopper chats with a widget on a product page, and Bargain AI haggles with them. It never goes below the floor price the merchant set. When both sides agree, the shopper gets that price at checkout.

## History

Bargain is built by Miracle Ayodele and Liplan Lekipising. It started as separate repositories and was brought together into this monorepo in November 2026.

## How it fits together

```
shopper ── widget ── Socket.IO chat ──┐
                     (REST fallback)  ▼
merchant ── merchant app ──────────► api ──► LLM: OpenRouter, OpenAI, Anthropic or Google
                                      ▲   (negotiation engine)
Shopify store ── integrations/shopify ┘   (optional adapter, parked)

visitor ── web (marketing) ──► links to the merchant app
```

Shopify is **not** required to run or develop Bargain. The Shopify app scaffold and theme extension live
under [`integrations/shopify`](integrations/shopify) and are parked; see [`integrations/README.md`](integrations/README.md).

The api decides every price in code (`src/negotiator`); the LLM only reads the shopper's message and phrases the reply. The chat between the widget and the api is described in [`apps/api/docs/chat-contract.md`](apps/api/docs/chat-contract.md).

| Folder | What it is | Stack | Serves |
|---|---|---|---|
| [`apps/api`](apps/api) | The backend: users, stores, pricing rules, bargain sessions, the Bargain AI negotiation engine (`src/negotiator`: analysis, deterministic pricing strategy, streamed reply with a price guard; provider set by `LLM_PROVIDER`), checkout providers (`mock` by default, optional Shopify adapter in `src/integrations/shopify`), the real-time chat (Socket.IO at `/socket.io`) and `GET /health` | Python 3.15, FastAPI, SQLAlchemy 2.1, Postgres, python-socketio, LangChain chat models (OpenRouter, OpenAI, Anthropic, Google), Redis (optional) | API |
| [`apps/web`](apps/web) | Landing page and marketing site: home, FAQ, privacy policy, and `/demo` (the demo store) | Astro 7, shadcn/ui on Base UI, Tailwind 4 | website |
| [`apps/merchant`](apps/merchant) | Merchant app: login, store picker, overview, bargains, pricing rules (with the widget embed code for non-Shopify sites), settings | TanStack Start (React 19, Vite) as a static SPA, shadcn/ui on Base UI, Tailwind 4 | merchant app |
| [`apps/widget`](apps/widget) | The chat widget shoppers see: real-time chat with Bargain AI over Socket.IO with streamed replies, offers and checkout, a REST fallback, and a generic embed (`window.Bargain.init` or `data-*` attributes). Plus a small Express server that serves the built `dist/bargain-widget.js` | Preact 11, socket.io-client, webpack 5, Tailwind 4, Express 5 | product pages |
| [`packages/ui`](packages/ui) | Shared shadcn/ui primitives on Base UI (`@workspace/ui/components/*`) used by the web and merchant apps | React 19, Base UI, Tailwind 4, class-variance-authority | — |
| [`integrations/shopify`](integrations/shopify) | **Optional, parked.** Shopify adapter: app scaffold, install flow via the api, and a theme extension that adds the widget | Shopify's React Router 7 app template, Polaris web components, Prisma 6 | Shopify admin |

## Run locally

Each app reads a `.env` in its own folder. Copy that folder's `.env.example` to `.env` and fill it in. The `.env` files are git-ignored.

Start the api, landing page, merchant app and widget dev server together from the repo root:

```bash
npm install        # JS deps (first time; includes the widget workspace)
npm run api:sync   # Python deps (first time)
npm run dev        # api :8000 · web :4321 · merchant :3000 · widget :8081
```

Start one at a time with `npm run api:dev`, `npm run dev:web`, `npm run dev:merchant`, or `npm run dev:widget`.
To build and serve the widget bundle (what storefronts load):

```bash
cd apps/widget && npm run build && npm start
```

```bash
cd integrations/shopify && npm install && npx prisma generate && npm run dev
```

- The api needs Postgres (`DB_*`) and two random secrets (`ACCESS_SECRET_KEY`, `REFRESH_SECRET_KEY`). It refuses to start without the secrets. For Bargain AI, set `LLM_PROVIDER` (`openrouter`, the default, `openai`, `anthropic` or `google`) and that provider's key — on OpenRouter, choose any model with `LLM_MODEL=<provider/model>` — or use `LLM_PROVIDER=fake` to negotiate offline without a key. `apps/api/README.md` shows how to run the whole flow locally (api, seeded store and rule, widget, mock checkout).
- Set the api's `FRONTEND_URL` to the merchant app's root (for example `https://app.example.com`). After a Shopify install or login, the api sends merchants to `FRONTEND_URL/?token=…`.
- Node 22.18 or newer is needed for the merchant app, the web app, the widget build and the Shopify app.

## Before deploying

- The web app and the merchant app are both static builds. Any static host works (Vercel, Netlify, Cloudflare Pages). For the merchant app, unknown paths must fall back to `index.html`.
- Deployment URLs are env-driven: the widget takes its API URL from `BARGAIN_API_URL` at build time or `apiUrl` at runtime, the web app from `PUBLIC_SITE_URL`/`PUBLIC_APP_URL`/`PUBLIC_WIDGET_URL`/`PUBLIC_DEMO_API_URL`, and the merchant app from `VITE_API_URL`/`VITE_SITE_URL`/`VITE_WIDGET_URL`.
- The chat uses Socket.IO. With more than one api process, enable sticky sessions (long-polling needs them), and set `SOCKET_CORS_ORIGINS` if you want to limit which sites can open the chat.

## License

Copyright (c) 2023-2026 Miracle Ayodele. All rights reserved. See [LICENSE](LICENSE).
