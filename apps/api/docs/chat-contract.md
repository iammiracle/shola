# Bargain chat contract (v1)

How the widget (`apps/widget`) talks to the API (`apps/api`): a Socket.IO chat with streamed replies, a
REST checkout, and a REST fallback for when the socket can't connect. This is the contract both sides
implement and were tested against end to end (real API on Postgres with the mock checkout provider, the built widget in a browser; the optional Shopify adapter is tested with a stubbed
Admin API).

Server: `apps/api/src/session/chat_socket.py` (Socket.IO), `apps/api/src/session/router.py` (REST).
Client: `apps/widget/src/chat/controller.ts`. Tests: `apps/api/tests/test_public_api.py`,
`apps/api/tests/test_checkout.py`, `apps/widget/test/controller.test.ts`.

## Rules

- The server is the only authority on prices. The client never sends a price except inside the
  shopper's own text.
- The floor (the rule's `threshold`, the session's minimum price) is never sent to the shopper, on the
  socket or over REST. Only merchant-authenticated endpoints return it.
- `sessionId` is the Bargain session slug, the same in Socket.IO and REST.
- The agent introduces itself as **Bargain AI**. Bargain stays the product name.

## Transport

- Socket.IO (`python-socketio` ASGI app mounted at `/socket.io` in the FastAPI app; client
  `socket.io-client`). Same origin as the REST API, e.g. `https://api.example.com`.
- Any origin (`SOCKET_CORS_ORIGINS`, default `*`), no cookies.
- The widget tries WebSocket first, then long-polling. With several API processes, polling needs sticky
  sessions.

## Client to server

| event | payload | server behaviour |
|---|---|---|
| `bargain:start` | `{ storeSlug, productId, variantId?, customerId? }` | New session for the store's most recently updated **active** rule that contains the product (and the variant, if given; without one, the first item for the product). Unknown store: `error` "Store does not exist". Inactive subscription or no rule: `error`. |
| `bargain:resume` | `{ storeSlug, sessionId }` | Replies `session_state`. Works for ended sessions too. A session of another store is "Session not found". |
| `bargain:message` | `{ sessionId, message }` | Messages longer than 1000 characters are cut to 1000 (the widget's composer stops at 1000). |
| `bargain:confirm_deal` | `{ sessionId }` | Accept the pending offer. `error` "No deal pending confirmation" if there is none. |
| `bargain:reject_deal` | `{ sessionId }` | Decline the pending offer and keep negotiating (status `deal_rejected`, offer held). |
| `bargain:cancel` | `{ sessionId }` | End the negotiation. On an already ended session it repeats the final status. |
| `bargain:feedback` | `{ sessionId, turnId?, rating: "up" \| "down" }` | Shopper thumbs feedback on a reply; stored on the matching `turns` row (latest message turn when `turnId` is omitted). |

## Server to client

| event | payload |
|---|---|
| `bargain:session_started` | `{ sessionId, storeSlug, product: { id, title, listPrice, currency }, welcomeMessage, status, currentOffer }` |
| `bargain:session_state` | `{ sessionId, messages: [{ role: "user" \| "assistant", content, timestamp }], status, currentOffer, finalPrice? }` |
| `bargain:message_received` | `{ sessionId, message, timestamp }` |
| `bargain:typing` | `{ sessionId, typing: boolean }` |
| `bargain:ai_chunk` | `{ sessionId, chunk }` |
| `bargain:ai_response_complete` | `{ sessionId, message, status, currentOffer, turnId? }` | `turnId` is the `turns` row id used for feedback. |
| `bargain:deal_confirmation_required` | `{ sessionId, price, currency }` |
| `bargain:session_ended` | `{ sessionId, status: "agreed" \| "failed" \| "cancelled", finalPrice? }` (`finalPrice` when agreed) |
| `bargain:error` | `{ sessionId?, error }` |

- `status`: `negotiating`, `pending_confirmation`, `deal_rejected`, `agreed`, `failed`, `cancelled`.
- `currentOffer`, `price`, `finalPrice`, `listPrice` are numbers (the widget also accepts `{ price }`).
- `currency` is the store's currency, else the API's `DEFAULT_CURRENCY` (`USD`).
- There is no `product.imageUrl` (pricing rules store no image).
- `session_state` carries no product or currency: the widget stores the product (with its currency)
  next to the session id when the session starts, and reuses it on resume.
- The `ai_response_complete` message is authoritative over the streamed chunks (they are equal; the price
  guard repairs prices while streaming).

### Event order

| shopper action | server sends |
|---|---|
| message | `message_received`, `typing {true}`, `ai_chunk`..., `typing {false}`, `ai_response_complete`, then `deal_confirmation_required` (pending) or `session_ended` (agreed / failed) |
| confirm_deal | one `ai_chunk` + `ai_response_complete` (the closing line, status `agreed`), then `session_ended {agreed, finalPrice}` |
| reject_deal | one `ai_chunk` + `ai_response_complete` ("let's keep negotiating", status `deal_rejected`). The widget switches to `deal_rejected` and back to the composer as soon as it sends. |
| cancel | `session_ended {cancelled}` only |
| message to an ended negotiation | `error` "This negotiation has ended." |

While an offer is pending (or after it was declined), a typed message is still accepted: a typed
acceptance ("yes", "deal") confirms it, a typed rejection works like Keep negotiating, and a new price
reopens the negotiation. The widget shows Accept / Keep negotiating instead of the composer while an
offer is pending.

## Checkout (REST)

`POST /api/v1/bargain/{store_slug}/session/{session_slug}/checkout/` with `{ variant_id }` (optional: the
session's variant is used when the body has none).

- Only for a session with an agreed deal: otherwise `409` "No agreed deal for this session", and the
  checkout provider is never called. The variant must be the one negotiated (`400` otherwise).
- The configured checkout provider (`CHECKOUT_PROVIDER`) creates the checkout and returns
  `{ data: { web_url, token, discount_code, ... } }`. `mock` (the default) returns a local
  `GET /demo/checkout` page on the API; `shopify` creates a one-time Shopify discount (price rule + code)
  and checkout. The widget opens `web_url`.
- Idempotent: calling it again for the same session returns the same checkout (`web_url`, `token`,
  `discount_code`) without creating another checkout. The widget calls it again when the shopper reloads
  the page after agreeing and before opening checkout.
- Unknown store or session: `404`.

## REST fallback

When the socket can't connect at all (two failed attempts before it ever connected) and the embed gave
`ruleSlug`, the widget uses the REST session endpoints instead (not streamed):

| | |
|---|---|
| `POST /api/v1/bargain/{store_slug}/session/create/` | `{ rule_slug, product_id, variant_id }` |
| `GET /api/v1/bargain/{store_slug}/session/{slug}/` | resume after a reload (`404` once failed or cancelled) |
| `PATCH /api/v1/bargain/{store_slug}/session/{slug}/update/` | `{ chats: [{ role: "user", content }] }`, one turn per user message (`403` once ended) |

Shopper-facing session fields:

| field | |
|---|---|
| `slug`, `store { name, slug }` | |
| `chats` | the first three entries are a hidden preamble (`chats.slice(3)` is the conversation); system entries are blanked |
| `item { item_name, item_url, retail_price }` | no `minimum_price` |
| `rule { name, scope, items }` | no `threshold` |
| `negotiation_status`, `current_offer`, `negotiation_round`, `final_price`, `product_id`, `variant_id` | engine state |
| `currency` | as on the socket |
| `truce` | `0` until agreed, then the agreed price (older widgets treat `truce > 0` as "deal done") |

In REST mode the widget shows the same product strip, current offer and offer card. **Accept** sends the
message "Yes, I accept." and **Keep negotiating** sends "No, let's keep negotiating."; the engine reads
them as a typed acceptance / rejection of the pending offer. **End** only forgets the session locally
(there is no REST cancel).

## Public rule lookup (optional Shopify integration)

`GET /api/v1/store/shopify/rules?shopify_id=<shop id>&product_id=<id>` (provided by
`integrations/shopify/router.py`, mounted when the Shopify integration is enabled) returns the store's
newest active rule containing the product: `{ id, name, slug, scope, active, items: [{ product_id,
variant_id, name, price, url, handle }], store: { name, slug, store_id } }`. No `threshold`, no creator.
Unknown shop: `404`. The parked Shopify theme extension passes the store, product and rule to
`Bargain.init(...)`.
