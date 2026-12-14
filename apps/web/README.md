# Bargain website (`apps/web`)

The public marketing site and demo store: landing page, `/bargain-ai` demo store,
FAQ and privacy policy. It is a static Astro site; the merchant app (login,
sign-up, dashboard) lives on its own domain and is only linked to from here.

## Stack

- [Astro 7](https://astro.build), static output (`output: "static"`): every page
  is plain HTML built ahead of time.
- React 19 through `@astrojs/react`, only for the shadcn components and the one
  interactive island (see below).
- Tailwind CSS 4 (`src/styles/global.css`) and shadcn/ui, style `base-lyra`
  (Base UI primitives, so components use `render`, not `asChild`), base colour
  mist, Phosphor icons, Oxanium + JetBrains Mono. Same preset as the merchant
  app, so both look the same.
- `@astrojs/sitemap` (`/sitemap-index.xml`), a generated `/robots.txt`
  (`src/pages/robots.txt.ts`), and Vercel Web Analytics
  (`@vercel/analytics/astro`).

## Pages

| URL                                        | File                                              |
| ------------------------------------------ | ------------------------------------------------- |
| `/`                                        | `src/pages/index.astro`                           |
| `/bargain-ai`                              | `src/pages/bargain-ai/index.astro`                |
| `/bargain-ai/collections/[handle]`         | `src/pages/bargain-ai/collections/[handle].astro` |
| `/bargain-ai/products/[handle]`            | `src/pages/bargain-ai/products/[handle].astro`    |
| `/faq`                                     | `src/pages/faq.astro`                             |
| `/privacy-policy`                          | `src/pages/privacy-policy.astro`                  |
| anything else                              | `src/pages/404.astro`                             |

Marketing sections live in `src/components/marketing/`. The shared `<head>`
(title, description, canonical, OpenGraph, Twitter card, icons) is in
`src/layouts/main.astro`; the values are in `src/lib/site.ts`.

### Demo store (`/bargain-ai`)

A small static storefront for trying the chat widget:

- `src/data/demo-catalog.ts` holds the demo collections (Snowboards, Apparel)
  and products (ids, variants, prices, images). The ids and prices match
  `apps/api/examples/seed_demo.py`; run that script to create or refresh the
  demo store and rule in Postgres.
- `src/layouts/demo.astro` is the storefront layout (store header, collection
  links, footer notice).
- `src/pages/bargain-ai/` generates the home, collection and product pages
  from the catalog (`getStaticPaths`).
- `src/components/demo/BargainWidget.astro` loads `bargain-widget.js` and calls
  `window.Bargain.init(...)` for the product on the page. When no widget origin
  is configured it shows a short setup note instead.
- Product illustrations are local SVGs in `public/images/demo/`.

The home page has a "Meet Bargain AI" section (`meet-bargain-ai.astro`) with a
static example conversation (`bargain-ai-conversation.astro`), and the nav/footer
link to the demo store.

### JavaScript

Pages ship almost no JavaScript:

- **Mobile menu** (`mobile-menu.tsx`, shadcn `Sheet`): the only React island,
  hydrated with `client:media="(max-width: 1023.98px)"`, so it loads only on
  screens where the menu button is visible.
- **Rotating hero word**: a small inline script in `hero.astro`, no framework.
- **Widget loader** (product pages only): the inline script in
  `src/components/demo/BargainWidget.astro` injects
  `${PUBLIC_WIDGET_URL}/bargain-widget.js` and calls `window.Bargain.init(...)`
  when the widget origin is configured.
- **FAQ**: native `<details>`/`<summary>` with the shadcn Accordion classes, no
  JavaScript.
- Everything else (cards, buttons, badges, icons, the desktop nav) is rendered
  to static HTML at build time.

## Environment

Copy `.env.example` to `.env` if you need to change anything. All values are
optional; no deployment host is hardcoded.

| Variable                 | Dev default             | Used for                                                        |
| ------------------------ | ----------------------- | --------------------------------------------------------------- |
| `PUBLIC_SITE_URL`        | `http://localhost:4321` | Canonical URLs, sitemap, `robots.txt`                           |
| `PUBLIC_APP_URL`         | `http://localhost:3000` | Merchant app links (`/auth/login`, `/auth/signup`); hidden in production when unset |
| `PUBLIC_WIDGET_URL`      | `http://localhost:8080` | Origin serving `bargain-widget.js` for the demo store           |
| `PUBLIC_DEMO_API_URL`    | `http://localhost:8000` | API origin for the demo store chat                              |
| `PUBLIC_DEMO_STORE_SLUG` | seeded demo store       | Bargain store slug for the demo store                           |
| `PUBLIC_DEMO_RULE_SLUG`  | seeded demo rule        | Pricing rule slug for the demo store                            |
| `PUBLIC_CONTACT_EMAIL`   | (unset)                 | Contact email shown on the privacy policy page                  |

The live demo in dev expects:

```bash
# API on :8000 (or set PUBLIC_DEMO_API_URL=http://127.0.0.1:8471 for run_demo.py)
npm run api:dev
# Widget dev server on :8080
npm run dev:widget
# Web on :4321
npm run dev:web
```

The in-app defaults above are only applied in development; a production build
requires the env values for whatever services you deploy.

It is read at build time, so rebuild after changing it.

## Commands

Requires Node 22+.

```bash
npm install
npm run dev        # dev server on http://localhost:4321
npm run build      # static site in dist/
npm run preview    # serve dist/ locally
npm run typecheck  # astro check
npm run lint       # eslint
npm run format     # prettier
```

Add shadcn components with `npx shadcn@latest add <component>` from this folder.

## Deploying

`npm run build` writes a self-contained static site to `dist/`. Host it
anywhere that serves static files:

- **Vercel**: import the repo, set the root directory to `apps/web` (Astro is
  detected). Web Analytics works once it is enabled in the Vercel project.
- **Netlify**: base directory `apps/web`, build command `npm run build`,
  publish directory `dist`.
- **Cloudflare Pages**: root directory `apps/web`, build command
  `npm run build`, output directory `dist`.
- **GitHub Pages**: build in a workflow and upload `apps/web/dist` with
  `actions/upload-pages-artifact`.

Set `PUBLIC_SITE_URL`, `PUBLIC_APP_URL` and the demo/widget variables in the
host's build environment. Pages are built as `faq/index.html` and linked without
a trailing slash (`/faq`); `404.html` is the not-found page. Outside Vercel, the
analytics script request (`/_vercel/insights/script.js`) simply 404s and nothing
is tracked.
