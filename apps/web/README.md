# Bargain landing page (`apps/web`)

The public website at [trybargain.co](https://trybargain.co): the landing page,
the AI negotiator page, FAQ and privacy policy. It is a static site; the merchant app (login, sign-up,
dashboard) lives on its own domain and is only linked to from here.

## Stack

- [Astro 7](https://astro.build), static output (`output: "static"`): every page
  is plain HTML built ahead of time.
- React 19 through `@astrojs/react`, only for the shadcn components and the one
  interactive island (see below).
- Tailwind CSS 4 (`src/styles/global.css`) and shadcn/ui, style `base-lyra`
  (Base UI primitives, so components use `render`, not `asChild`), base colour
  mist, Phosphor icons, Oxanium + JetBrains Mono. Same preset as the merchant
  app, so both look the same.
- `@astrojs/sitemap` (`/sitemap-index.xml`), `public/robots.txt`, and Vercel Web
  Analytics (`@vercel/analytics/astro`).

## Pages

| URL               | File                             |
| ----------------- | -------------------------------- |
| `/`               | `src/pages/index.astro`          |
| `/ai-negotiator`  | `src/pages/ai-negotiator.astro`  |
| `/faq`            | `src/pages/faq.astro`            |
| `/privacy-policy` | `src/pages/privacy-policy.astro` |
| anything else     | `src/pages/404.astro`            |

Page sections live in `src/components/marketing/`. The shared `<head>` (title,
description, keywords, canonical, OpenGraph, Twitter card, icons) is in
`src/layouts/main.astro`; the values are in `src/lib/site.ts`.

### AI negotiator (Bargain AI)

Bargain AI is Bargain's AI negotiator, the agent that talks to shoppers:

- `/ai-negotiator` (`src/pages/ai-negotiator.astro`): hero ("Stop losing
  customers who hesitate at checkout."), "Watch Bargain AI in Action" with the
  product demo, the feature list ("Everything included with your store
  integration") and links to pricing and the FAQ. Its title, description and
  keywords are `NEGOTIATOR_*` in `src/lib/site.ts`.
- Home page: the "Meet Bargain AI" section (`meet-negotiator.astro`) between
  Features and Pricing, and an "AI Negotiator" link in the navigation and footer.
- `/faq`: the four Bargain AI questions (06 to 09, anchor `/faq#ai-negotiator`).
- `negotiator-demo.astro`: the product demo (Air Max 270 React, $89.99) with the
  slot `#bargain-demo-btn` that the widget renders its negotiate button into. See
  "Environment" for turning on the live widget; without it the slot links to the
  example conversation (`negotiator-conversation.astro`, static).
- Look: the brand accent green is the Tailwind colour `brand` (`#639585`), its
  animated gradient is `.brand-gradient` (still under reduced motion), and the
  name "Bargain AI" in headings is set in the preset font, semibold italic, in
  the `brand` colour. Everything else uses the preset (Oxanium, JetBrains Mono,
  mist).
- Images: `public/images/demo/airmax.webp` (the demo product photo).

### JavaScript

Pages ship almost no JavaScript:

- **Mobile menu** (`mobile-menu.tsx`, shadcn `Sheet`): the only React island,
  hydrated with `client:media="(max-width: 1023.98px)"`, so it loads only on
  screens where the menu button is visible.
- **Rotating hero word and "Watch bargain demo"**: a small inline script in
  `hero.astro`, no framework.
- **Widget loader** (`/ai-negotiator` only): a small inline script in
  `negotiator-demo.astro` that injects `${PUBLIC_WIDGET_URL}/bargain-widget.js`
  (Bargain's widget, `apps/widget`) and calls `window.Bargain.init(...)`, only
  when the demo variables are set. Without them it does nothing and no widget is
  requested.
- **FAQ**: native `<details>`/`<summary>` with the shadcn Accordion classes, no
  JavaScript.
- Everything else (cards, buttons, badges, icons, the desktop nav) is rendered
  to static HTML at build time.

## Environment

Copy `.env.example` to `.env` if you need to change anything.

| Variable                       | Default                     | Used for                                           |
| ------------------------------ | --------------------------- | -------------------------------------------------- |
| `PUBLIC_APP_URL`               | `https://app.trybargain.co` | Merchant app links (`/auth/login`, `/auth/signup`) |
| `PUBLIC_WIDGET_URL`      | (unset)                     | Origin serving Bargain's `bargain-widget.js`       |
| `PUBLIC_DEMO_API_URL`    | widget default              | API origin for the `/ai-negotiator` demo chat      |
| `PUBLIC_DEMO_STORE_SLUG` | (unset)                     | Store the `/ai-negotiator` demo negotiates for     |
| `PUBLIC_DEMO_PRODUCT_ID` | (unset)                     | Product in that store's active rule                |

The live demo on `/ai-negotiator` needs `PUBLIC_WIDGET_URL`, `PUBLIC_DEMO_STORE_SLUG`
and `PUBLIC_DEMO_PRODUCT_ID`. It uses Bargain's own widget and api; the page
shows the product at $89.99, so give the demo product that list price in the
store's rule.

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

Set `PUBLIC_APP_URL` in the host's build environment if the merchant app is
not at `https://app.trybargain.co`. Pages are built as `faq/index.html` and
linked without a trailing slash (`/faq`); `404.html` is the not-found page.
Outside Vercel, the analytics script request (`/_vercel/insights/script.js`)
simply 404s and nothing is tracked.
