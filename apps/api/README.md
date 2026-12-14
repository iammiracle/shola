# Bargain API

FastAPI backend for Bargain: users, stores, pricing rules, bargain sessions, and the AI negotiator
**Shola**. Checkout goes through a provider interface (`mock` by default; the optional Shopify adapter lives
in `src/integrations/shopify`). Python 3.15, SQLAlchemy 2.1 on Postgres.

The negotiator and the real-time chat were ported from the Shola API (`api.getshola.com`, TypeScript,
Aug 2025). See [Ported from Shola](#ported-from-shola) for what went where.

## Run locally

```bash
cd apps/api
uv sync                         # creates .venv from pyproject.toml + uv.lock
cp .env.example .env            # fill in DB_*, the two secrets, MAIL_*, an LLM key
cd src && uv run uvicorn main:app --reload
```

- REST docs: `http://localhost:8000/docs`. Health: `GET /health`.
- Socket.IO chat: same origin, path `/socket.io`.
- No LLM key? Set `LLM_PROVIDER=fake` for an offline, deterministic negotiator.
- Try the chat: `examples/socket_client.py` (CLI) or open `examples/widget-client.html?api=http://localhost:8000&store=<slug>&product=<id>`.

Whole flow with the widget, checkout included, no LLM key and no Shopify store:

```bash
docker run -d --rm --name bargain-pg -e POSTGRES_USER=bargain -e POSTGRES_PASSWORD=bargain -p 5432:5432 postgres:17
cd apps/api/src
uv run python ../examples/run_demo.py          # API on :8471, fake LLM + mock checkout
uv run python ../examples/seed_demo.py         # in another shell: store + rule
cd ../../widget && npm run dev                 # then open http://localhost:8080/?api=http://127.0.0.1:8471&debug=1
```

(`DB_*` in `.env` must point at that Postgres.) The seeded custom store and rule match the products in the
widget's `dev/index.html`. The mock checkout provider returns a local `GET /demo/checkout` page on the API,
so the deal flow works end to end with no external service.

Tests (no database, no LLM; the HTTP tests use fakes for the database):

```bash
uv run pytest tests
```

Dependencies are managed with [uv](https://docs.astral.sh/uv/): `pyproject.toml` holds the direct deps
and `uv.lock` pins the full graph. Add one with `uv add <package>`; install with `uv sync` (it also
installs the `dev` group: pytest and httpx).

## Environment

All variables are in `.env.example`. New with the negotiator:

| Variable | Default | |
|---|---|---|
| `LLM_PROVIDER` | `openai` | `openai`, `anthropic`, `google`, or `fake` (offline, keyword analysis + templated replies) |
| `LLM_MODEL` | `gpt-4.1-mini` / `claude-haiku-4-5` / `gemini-2.5-flash` | reply model |
| `LLM_ANALYSIS_MODEL` | `LLM_MODEL` | analysis model (always temperature 0) |
| `LLM_TEMPERATURE` | `0.7` | reply temperature |
| `LLM_MAX_TOKENS` | `500` | reply length cap |
| `OPENAI_SECRET_KEY` (or `OPENAI_API_KEY`), `ANTHROPIC_API_KEY`, `GOOGLE_API_KEY` | | key for the chosen provider |
| `DEFAULT_CURRENCY` | `USD` | for stores with no currency on record |
| `SOCKET_CORS_ORIGINS` | `*` | comma-separated origins allowed to open the chat socket |
| `CHECKOUT_PROVIDER` | `mock` | `mock` (local `/demo/checkout` page) or `shopify` (optional adapter) |
| `PUBLIC_API_URL` | `APP_URL` / `http://localhost:8000` | public API origin used for mock checkout links |
| `SHOPIFY_ENABLED` | unset | `true` mounts `/api/v1/store/shopify/*`; unset enables it only when both Shopify keys are set |
| `SHOPIFY_API_VERSION` | `2026-10` | Admin API version used by the optional Shopify integration |

LLM clients are created on first use, so the API starts without a key.

## The negotiation engine (`src/negotiator`)

One shopper message runs three steps, the same nodes as Shola's LangGraph graph:

```
shopper message
  -> analysis  (LLM, structured output: intent, sentiment, priceRequested)
  -> strategy  (code only: decides the next price and the status)
  -> response  (LLM phrases the reply around that price; PriceGuard repairs any other price)
```

| File | |
|---|---|
| `state.py` | `NegotiationState` (list price, floor, current/previous offer, last customer offer, round, status, final price) and statuses |
| `strategy.py` | Deterministic pricing, a port of Shola's `strategy_node` with the same constants |
| `prompt.py` | Shola persona, analysis prompt, reply prompt (Shola's 4 example negotiations), fixed messages, price formatting in the store's money format |
| `price_guard.py` | Streams the reply and replaces any price-like number that the strategy did not decide |
| `llm.py` | Provider selection (`LLM_PROVIDER`) over LangChain chat models, plus the offline `fake` provider |
| `engine.py` | `run_turn`, `confirm_deal`, `reject_deal`, `cancel` |

**Who decides the price.** Only `strategy.py`. The agreed price (`final_price`, copied to `truce` for
checkout) is set when the shopper confirms a pending offer; nothing is parsed from the AI's text (the
old bot looked for "Congratulations! Deal is done! Price: X").

**Strategy** (list price `L`, floor `F` = the rule's minimum price, current offer `C`, round `r`, shopper price `P`):

| Shopper | Result |
|---|---|
| accepts (no price, or `P >= C`) | `pending_confirmation` at `C` (or `min(P, L)`) |
| `reject_negotiation` | `failed` |
| `reject_offer` | `deal_rejected`, offer held |
| `P < F` | concede `min(10% of (C - F), 10)`, never below `F` |
| `P >= C` | `P > L`: back to `L`, keep negotiating; else `pending_confirmation` at `P` |
| `F <= P < C` | concede `30%` of the gap in rounds 1-2, `50%` after, at least `5`; if that would go below `P`, take `P` (`pending_confirmation`) |
| no price | hold `C` |

Always clamped to `[F, L]` and rounded to cents. Two deliberate changes from Shola: an "accept" that
names a price below the current offer is treated as a counter-offer (Shola accepted any price above the
floor), and the minimum concession never undercuts the shopper's own offer.

While a deal is pending, a typed acceptance ("yes", "deal") confirms it, a typed rejection works like
"No deal", and a new offer reopens the negotiation. The REST widget has no Deal button, so this is how
it closes deals.

**Price guard.** Allowed amounts in a reply: the current offer, the list price, the previous offer, the
shopper's last offer and the saving (list minus offer). Any other number that looks like a price (next
to a currency marker, or within half the floor to 1.5x the list price and not followed by `%` or a unit)
is replaced with the current offer as it streams, so the streamed text equals the stored reply. A reply
that never states the offer gets "My current offer is X." appended. The floor is never sent to the LLM.

**Failures.** If the analysis call fails, keyword analysis is used. If the reply call fails before any
text, a fixed reply stating the offer is used. A turn always completes with a code-decided price.

**Why no LangGraph runtime.** Shola's graph is a straight line (its conditional edge points at
`__wait__`, which is not a node, so each turn ends after the response), and its state was kept in Redis
between turns. The three nodes are kept as functions and run in order; the state is persisted on the
session row. That avoids a graph runtime and checkpointer, and keeps token streaming through the price
guard simple. LangChain chat models are still used for the provider abstraction and structured output.

## Real-time chat (Socket.IO, contract v1)

The full contract between the API and the widget (events, order, checkout, REST fallback, what is never
sent to shoppers) is in [`docs/chat-contract.md`](docs/chat-contract.md). In short:

Socket.IO server (`python-socketio`, ASGI) mounted in the FastAPI app at `/socket.io`
(`src/session/chat_socket.py`). Any origin, no cookies. `sessionId` is the Bargain session slug.

Client to server:

| Event | Payload | |
|---|---|---|
| `bargain:start` | `{ storeSlug, productId, variantId?, customerId? }` | New session for the store's most recently updated active rule that contains the product (and variant, if given) |
| `bargain:resume` | `{ storeSlug, sessionId }` | Re-join after a reload |
| `bargain:message` | `{ sessionId, message }` | Shopper message (max 1000 characters) |
| `bargain:confirm_deal` | `{ sessionId }` | Accept the pending offer |
| `bargain:reject_deal` | `{ sessionId }` | Decline the pending offer, keep negotiating |
| `bargain:cancel` | `{ sessionId }` | End the negotiation |

Server to client:

| Event | Payload |
|---|---|
| `bargain:session_started` | `{ sessionId, storeSlug, product: { id, title, listPrice, currency }, welcomeMessage, status, currentOffer }` |
| `bargain:session_state` | `{ sessionId, messages: [{ role, content, timestamp }], status, currentOffer, finalPrice? }` |
| `bargain:message_received` | `{ sessionId, message, timestamp }` |
| `bargain:typing` | `{ sessionId, typing }` |
| `bargain:ai_chunk` | `{ sessionId, chunk }` |
| `bargain:ai_response_complete` | `{ sessionId, message, status, currentOffer }` |
| `bargain:deal_confirmation_required` | `{ sessionId, price, currency }` |
| `bargain:session_ended` | `{ sessionId, status: "agreed" \| "failed" \| "cancelled", finalPrice? }` |
| `bargain:error` | `{ sessionId?, error }` |

`status`: `negotiating`, `pending_confirmation`, `deal_rejected`, `agreed`, `failed`, `cancelled`.

Event order for a message: `message_received`, `typing {true}`, `ai_chunk`..., `typing {false}`,
`ai_response_complete`, then `deal_confirmation_required` (pending) or `session_ended` (agreed / failed).
`confirm_deal` and `reject_deal` reply with one `ai_chunk` + `ai_response_complete` (Shola's closing /
"let's keep negotiating" message), and `confirm_deal` then sends `session_ended`. `cancel` sends
`session_ended` only; on an already ended session it repeats the final status. Messages to an ended
negotiation get `bargain:error` "This negotiation has ended.".

Implementation notes: `product.imageUrl` is never sent (pricing rules store no image). `currency` is the
store's currency, else `DEFAULT_CURRENCY`. Turns on one session are serialised per process; with
several API processes, run Socket.IO with sticky sessions.

After `session_ended` with `agreed`, the widget calls
`POST /api/v1/bargain/{store_slug}/session/{session_slug}/checkout/`, which delegates to the configured
checkout provider (`session/checkout.py`): `mock` returns a local demo checkout URL, `shopify` creates a
discount and checkout in the optional adapter. It answers `409` for a session without an agreed deal, `400`
for another variant, and returns the same checkout when called again (stored in `checkout_url`) instead of
creating a second checkout.

## REST sessions

Unchanged paths. `PATCH .../session/{slug}/update/` with `chats` runs each user message through the same
engine (not streamed) and returns the same shape as before:

- `chats` starts with three hidden entries (the old widget renders `chats.slice(3)`), then Shola's welcome.
  The hidden system entry contains no prices.
- `truce` stays `0` until the deal is agreed, then equals the agreed price (the old widget treats
  `truce > 0` as "deal done").
- New optional fields: `negotiation_status`, `current_offer`, `negotiation_round`, `final_price`,
  `product_id`, `variant_id`, `currency`.
- Shopper-facing session responses (create/get/update) never carry the floor: `item` has no
  `minimum_price`, `rule` has no `threshold`, and system messages are blanked (sessions created by the
  old bot stored the floor in their system prompt). The merchant list (`GET .../sessions/`) is unchanged.
- `GET /api/v1/store/shopify/rules` (optional Shopify integration, public, used by the theme extension)
  returns the rule's `id`, `name`, `slug`, `scope`, `active`, `items` (with list prices) and `store`
  (`name`, `slug`, `store_id`), with no `threshold` and no `creator`. The merchant rule endpoints still
  return `threshold`.
- Unknown store slugs (or Shopify ids) are `404` on every public endpoint, including checkout.
- Sessions created by the old bot keep working: the engine starts them at the list price.
- `failed` and `cancelled` sessions become inactive; messages to an ended negotiation get 403.

## Database changes

All additive, on `sessions`: `product_id`, `variant_id`, `customer_id`, `negotiation_status`,
`current_offer`, `previous_offer`, `last_customer_offer`, `negotiation_round`, `final_price`,
`negotiation` (JSONB: last analysis + per-turn log), `completed_at`, `checkout_url`. The app creates
tables with `create_all` (no Alembic yet), so a schema change requires recreating the database.

## Deploying

- Render / Heroku-style: `Procfile` and `render.yaml` (`cd src && uvicorn main:app`).
- Railway: `railway.json` (Nixpacks, same start command, health check on `/health`, restart on failure).
  Add a Postgres service and set `DB_*` from it, plus the variables above.
- Redis stays optional (`REDIS_URL`, store-list cache). Chat state is in Postgres, so it is not needed
  for the chat, and sessions survive restarts.
- Shopify webhooks registered on install (only when the optional Shopify integration is enabled):
  `app/uninstalled` and `shop/update` (keeps the store's name, currency, money format and timezone in
  sync). Both go to `/api/v1/store/shopify/uninstall`, which dispatches on the topic. Stores installed
  earlier only get `shop/update` after reinstalling.
- The core API does not import Shopify modules unless `SHOPIFY_ENABLED=true` or `CHECKOUT_PROVIDER=shopify`;
  the adapter lives in `src/integrations/shopify/` (`router.py`, `checkout.py`).

## Ported from Shola

| Shola (`api.getshola.com`) | Here |
|---|---|
| LangGraph graph: `analysis_node`, `strategy_node`, `response_node`, `prompt.ts` | `src/negotiator` (see above) |
| `lib/llm.ts` (OpenAI/Anthropic; nodes hardcoded to Gemini) | `negotiator/llm.py`: OpenAI, Anthropic, Google by `LLM_PROVIDER` |
| `tools.ts` `check_product` (mock products) | session item from the store's real pricing rule (`rule.items`, `threshold`) |
| `tools.ts` `validate_price_offer` | strategy floor clamp + price guard |
| `tools.ts` `generate_discount_code`, socket `generateDiscountCode` (codes Shopify never saw) | checkout endpoint + provider (`session/checkout.py`; mock by default, Shopify price rule + code in `integrations/shopify/checkout.py`) |
| `BargainSocketService.ts` | `session/chat_socket.py`, contract v1 (`deal_completed` / `deal_rejected_confirmed` became `session_ended` / `ai_response_complete`) |
| `SessionManager.ts` (Redis, 24h TTL) | state on the `sessions` row (no expiry) |
| `bargain_session` / `bargain_message` tables (defined, never written) | columns above; messages stay in `chats` with timestamps, offers in the `negotiation` log |
| `routes.ts` `POST /api/bargain/start`, `GET /api/bargain/:id` | `POST .../session/create/`, `GET .../session/{slug}/`, socket `start` / `resume` |
| `/health`, `railway.json`, `RAILWAY-DEPLOYMENT.md` | `GET /health` (with a DB check), `railway.json`, Deploying above |
| `SHOP_UPDATE` webhook | `shop/update` handling (store fields only) |
| `APP_UNINSTALLED` webhook | already here (`/api/v1/store/shopify/uninstall`) |
| `examples/*.js`, `*.html`, `*.jsx` | `examples/socket_client.py`, `examples/widget-client.html`; the product widget is `apps/widget` |
| Auth: cookie sessions (`AuthManager`, `user_session`), Shopify OAuth via `shopify-app-express`, App Bridge `id_token` handling, embedded HTML page, `/exitiframe`, `/api/auth/status`, `/api/auth/session` | Bargain's JWT auth (`src/auth`) covers login; optional Shopify OAuth/billing lives in `src/integrations/shopify/router.py`; the embedded admin app is `integrations/shopify` (Shopify's app template does session tokens and the iframe breakout) |
| Not carried over | Mock products and their unused rules (bulk discounts, bundles); `maxRounds`, `urgencyLevel`, `negotiationNotes` (never used); helmet CSP and the CORS allowlist (the API has no HTML pages; the widget needs any origin); Drizzle migrations; copying the shop owner's email onto the user on shop update |
