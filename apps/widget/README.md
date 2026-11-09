# Bargain Widget

The chat widget shoppers see on product pages, plus the small Express server that serves it.

- `widget/`: the widget. Preact 11 + TypeScript, webpack 5, Babel 8, Tailwind 4. Builds to one script, `bargain-widget.js`.
- `app.js` + `public/`: Express 5 server that serves `public/bargain-widget.js` (committed) on Heroku. `/` redirects to https://trybargain.co.

Shoppers negotiate with **Shola**, Bargain's AI sales agent, over a real-time Socket.IO chat with streamed replies. When they agree on a price, the widget gets a Shopify checkout with the discount from the REST API and sends them to it.

This widget replaces the separate Shola widget (React + Vite, `widget.getshola.com`). Everything it did lives here now. See [What came from the Shola widget](#what-came-from-the-shola-widget).

## Embedding

Load the script once per page:

```html
<script src="https://bargain-widget-d6a7fad478ab.herokuapp.com/bargain-widget.js" defer></script>
```

It exposes two APIs. Both are supported, and both can be used on the same page.

### 1. Shopify (theme extension): `window._bargainInit`

`apps/shopify/extensions/bargain-theme-extension` sets `window.BargainShopifyProductData`, loads the script, creates `#bargain-div-<productId>` in the product form, gets the product's rule from `GET /api/v1/store/shopify/rules`, and then calls:

```js
window._bargainInit({
  productId: '8941757595961',
  currentVariantId: '47526031294777',
  shopId: '67512041695',
  rule_data: { slug: '<rule slug>', store: { slug: '<store slug>' }, items: [...] },
});
```

The store slug comes from `rule_data.store.slug` (or `storeSlug`), and the rule slug from `rule_data.slug` (or `ruleSlug` / `rule_id`). The button is rendered in `#bargain-div-<productId>`, or in `element` if given, or else at the end of `<body>`. `_bargainInit.getApiEndpoint()` returns the REST base (`<apiUrl>/api/v1`), and the theme extension uses it.

The async loader form (`_bargainInit('init', config)`, queued before the script arrives) works too. `'open'` and `'close'` are also accepted as commands.

### 2. Any website: `window.Bargain`

```html
<div id="bargain-widget"></div>
<script>
  window.addEventListener('DOMContentLoaded', function () {
    Bargain.init({
      storeSlug: 'f9cb5b906fde46',
      productId: '8941757989177',
      variantId: '47526031950137',
      target: '#bargain-widget',
    });
  });
</script>
```

| option | required | |
|---|---|---|
| `storeSlug` | yes | Bargain store slug |
| `productId` | yes | product the store's rule covers |
| `variantId` | Shopify | variant to negotiate. Checkout needs it |
| `customerId` | no | passed through to the session |
| `ruleSlug` | no | needed only for the REST fallback (with `variantId`) |
| `target` | no | element, element id or CSS selector for the button. If you leave it out, the widget uses `#bargain-widget-<productId>` or `#bargain-widget`. With `null` there's no button and you open the chat with `Bargain.open()` |
| `apiUrl` | no | API origin. See [Configuration](#configuration) |
| `stage` | no | `prod` (default) or `dev` |
| `buttonText`, `subtitle` | no | button copy |
| `debug` | no | log socket traffic to the console |
| `onEvent` | no | `(event) => void`. See [Events](#events) |

`Bargain.init()` returns `{ open, close, destroy }`. The globals `Bargain.open(productId?)`, `Bargain.close(productId?)` and `Bargain.destroy(productId?)` act on the given product, or on the last one initialised. `Bargain.show` and `Bargain.hide` are aliases (the old `window.Shola.bargain.show/hide`). Calling `init` again for the same store and product replaces the previous widget.

You can also skip the JS and use attributes on the script tag:

```html
<div id="bargain-widget"></div>
<script src=".../bargain-widget.js" data-store-slug="f9cb5b906fde46" data-product-id="8941757989177"
        data-variant-id="47526031950137" data-target="#bargain-widget" defer></script>
```

The merchant app's rule page ("Add Bargain to your site") generates this generic embed for each product of the rule, with `apiUrl`, `storeSlug`, `productId`, `variantId` and `ruleSlug` filled in (`apps/merchant/src/features/merchant/rules/embed-snippet.ts`). Shopify stores don't need it: the theme extension embeds the widget.

## Configuration

`apiUrl` is the API origin, e.g. `https://api.trybargain.co`. A trailing `/api/v1` is accepted and stripped. REST calls go to `<apiUrl>/api/v1/...`, and the chat socket connects to `<apiUrl>` with path `/socket.io`. The first of these that is set wins:

1. `apiUrl` passed to `Bargain.init()` / `_bargainInit()`
2. `window.BargainConfig = { apiUrl }`, set before the script loads
3. `data-api-url` on the `<script>` tag
4. the build-time default: the `BARGAIN_API_URL` env var at build time, else `https://api.trybargain.co`. With `stage: 'dev'` (or `'local'`) the default is `https://bargain-api.onrender.com`

## Chat

The widget implements the Bargain chat contract (v1) that `apps/api` serves. The full contract (event order, checkout, REST fallback, what is never sent to shoppers) is in [`apps/api/docs/chat-contract.md`](../api/docs/chat-contract.md). In short:

| client → server | when |
|---|---|
| `bargain:start { storeSlug, productId, variantId?, customerId? }` | the chat opens and no session is stored |
| `bargain:resume { storeSlug, sessionId }` | the chat opens, or the socket reconnects, with a stored session |
| `bargain:message { sessionId, message }` | the shopper sends a message (at most 1000 characters, the API's limit) |
| `bargain:confirm_deal` / `bargain:reject_deal { sessionId }` | **Accept** / **Keep negotiating** on an offer |
| `bargain:cancel { sessionId }` | **End** → **End** in the header |

| server → client | widget |
|---|---|
| `session_started` | stores the session, shows the welcome message and the product strip (title, list price) |
| `session_state` | replaces the history (resume). Restores a pending offer, or the deal screen if the deal was agreed |
| `message_received`, `typing` | typing indicator |
| `ai_chunk` | appends to the streaming reply (with a caret) |
| `ai_response_complete` | finalises the reply (its `message` wins over the chunks), updates status and current offer |
| `deal_confirmation_required` | swaps the composer for the offer card: Accept / Keep negotiating |
| `session_ended` | `agreed`: deal screen and checkout. `failed` / `cancelled`: "Start a new negotiation" |
| `error` | dismissible error banner. If a `resume` fails, the widget forgets the session and starts a new one |

- **Sessions** are stored per store and product in `localStorage` (`bargain:session:<storeSlug>:<productId>`). Closing the chat disconnects the socket but keeps the session. Reopening it or reloading the page resumes the session. A failed or cancelled negotiation, or opening checkout, clears it.
- **Reconnect**: Socket.IO reconnects automatically (1–5 s backoff) and the widget sends `resume`. The header shows Online, Connecting… or Offline. The transport is WebSocket first, with long-polling where WebSockets are blocked.
- **Checkout**: on `session_ended` `agreed` (and when a reload resumes an agreed session), the widget calls `POST /api/v1/bargain/<store>/session/<session>/checkout/ { variant_id }`. The API returns the same checkout on repeat calls. **Proceed to checkout** then opens the returned Shopify `web_url` in a new tab. It's a real link, so popup blockers don't stop it.
- **REST fallback**: if the socket can't connect at all (two failed attempts before it ever connected) and `ruleSlug` and `variantId` are known, the widget switches to the old REST flow, which isn't streamed. That flow is `session/create/`, then `PATCH .../update/` with `chats`. It shows the same product strip, current offer and offer card, from the session's `item`, `currency`, `current_offer` and `negotiation_status`. **Accept** and **Keep negotiating** send "Yes, I accept." / "No, let's keep negotiating." as messages, which the API reads as a typed answer to the pending offer. Without them the widget shows "We can't reach Bargain right now" and keeps retrying.

## Events

Each lifecycle event goes to `onEvent` and is also dispatched on `window` as a `CustomEvent` named `bargain-widget:<type>`. The event's `detail` is the event object below:

| type | detail |
|---|---|
| `open` / `close` | `{ productId, sessionId }` |
| `session` | new session: `{ productId, sessionId }` |
| `deal` | an offer awaits confirmation: `{ productId, sessionId, price, currency }` |
| `ended` | `{ productId, sessionId, status, price?, currency? }` |
| `checkout` | the shopper opened checkout: `{ productId, sessionId, url, price }` |
| `error` | `{ productId, sessionId?, error }` |

```js
window.addEventListener('bargain-widget:ended', (e) => console.log(e.detail.status, e.detail.price));
```

## UI and isolation

- The button renders inside the target. The chat dialog renders in its own host at the end of `<body>`, so the theme's click handlers (the theme extension's `preventDefault` on `#bargain-div-*`), transforms and stacking contexts can't break it. Its z-index is 2147483647.
- The dialog is a 400 px panel at the bottom right on desktop and full screen on phones. It opens with a fade and scale.
- Accessibility: `role="dialog"` with `aria-modal`, a focus trap, Escape to close, and focus returned to the button. The message list is `role="log"` (polite live region) and errors are `role="alert"`. Buttons have labels. When the composer, offer card and deal screen swap, focus moves to the new area's main control. Animations respect `prefers-reduced-motion`.
- Composer: an auto-growing textarea. Enter sends and Shift+Enter adds a new line.
- CSS: Tailwind utilities are `!important` and every selector is prefixed with `.my-widget` (`postcss.config.cjs`). Cascade layers are flattened, so the storefront's CSS can't restyle the widget and the widget doesn't leak onto the page. Sizes are pinned in px, so themes with `html { font-size: 62.5% }` don't shrink the widget.

## Development

Needs Node.js 22.18+ or 24.11+.

```sh
cd widget
npm install
npm start            # webpack dev server on http://localhost:8080 with dev/index.html
```

`dev/index.html` shows both embeds (a Shopify-style `_bargainInit` product inside a product form, and a generic `Bargain.init` product), with an event log and a 62.5% root font size like Shopify themes. Point it at an API with `?api=http://localhost:8000`, and add `&debug=1` to log socket traffic.

```sh
npm run typecheck    # tsc --noEmit
npm test             # controller tests against the contract (node --test, no browser, no API)
npm run build:dev    # unminified build with source maps into dist/ (no copy)
```

## Build and deploy

```sh
cd widget
BARGAIN_API_URL=https://api.trybargain.co npm run build   # BARGAIN_API_URL is optional
```

`npm run build` makes a minified production bundle (`webpack --env prod`), and `postbuild` copies `dist/bargain-widget.js` to `../public/`. Commit `public/bargain-widget.js` and deploy the Express app (`npm start` in this folder, `PORT` env). The server sends `Access-Control-Allow-Origin: *` on the static files, so `<script crossorigin>` and module loaders work too. The build doesn't run git or push anything.

The bundle is about 176 KiB minified (about 50 KiB gzipped) and includes `socket.io-client`. Before this change, `public/` held an unminified development build of 575 KiB.

## What came from the Shola widget

| Shola widget | here |
|---|---|
| `window.Shola.bargain.init/show/hide`, button in `#shola-bargain-btn` | `window.Bargain.init/open/close` (`show`/`hide` aliases), with a configurable `target` |
| `useChat` socket client: start, streamed `ai_chunk`, `ai_response_complete`, deal confirm/reject, session ended | `src/chat/controller.ts`, on the shared contract v1. It adds resume, reconnect, typing, cancel and errors |
| Accept / "Not quite" buttons replacing the input | Offer card with Accept / Keep negotiating |
| Current-offer section above the input | Product strip with list price and current offer |
| "Congratulations" deal screen and checkout button | Deal screen with price, savings, and checkout through the REST endpoint |
| Online dot, system messages, auto-resize textarea, Enter to send, open/close animation, max z-index, "Powered by" footer | Ported |
| `VITE_BACKEND_URL` | `BARGAIN_API_URL` at build time, plus runtime overrides |
| `vercel.json`: `/` redirects to the site, CORS on the script | `app.js`: `/` → trybargain.co, CORS on `public/` |
| Not ported | `bargain:accept`/`reject`, `offer_received`, `deal_completed` and `deal_rejected_confirmed` events (not in the contract). The `publicKey`/`storeUrl`/`productPrice`/`theme` config (the store slug identifies the store, prices come only from the server, and the theme option was never implemented). The Shola logo (the product stays Bargain). React StrictMode and the Vite/ESLint template files |
