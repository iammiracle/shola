# Bargain marketing site (`apps/site`)

The public website at [trybargain.co](https://trybargain.co): the landing page,
FAQ and privacy policy. It is a static site; the merchant app (login, sign-up,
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
| `/faq`            | `src/pages/faq.astro`            |
| `/privacy-policy` | `src/pages/privacy-policy.astro` |
| anything else     | `src/pages/404.astro`            |

Page sections live in `src/components/marketing/`. The shared `<head>` (title,
description, keywords, canonical, OpenGraph, Twitter card, icons) is in
`src/layouts/main.astro`; the values are in `src/lib/site.ts`.

### JavaScript

Pages ship almost no JavaScript:

- **Mobile menu** (`mobile-menu.tsx`, shadcn `Sheet`): the only React island,
  hydrated with `client:media="(max-width: 1023.98px)"`, so it loads only on
  screens where the menu button is visible.
- **Rotating hero word and "Watch bargain demo"**: a small inline script in
  `hero.astro`, no framework.
- **FAQ**: native `<details>`/`<summary>` with the shadcn Accordion classes, no
  JavaScript.
- Everything else (cards, buttons, badges, icons, the desktop nav) is rendered
  to static HTML at build time.

## Environment

Copy `.env.example` to `.env` if you need to change anything.

| Variable         | Default                     | Used for                                            |
| ---------------- | --------------------------- | --------------------------------------------------- |
| `PUBLIC_APP_URL` | `https://app.trybargain.co` | Merchant app links (`/auth/login`, `/auth/signup`) |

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

- **Vercel**: import the repo, set the root directory to `apps/site` (Astro is
  detected). Web Analytics works once it is enabled in the Vercel project.
- **Netlify**: base directory `apps/site`, build command `npm run build`,
  publish directory `dist`.
- **Cloudflare Pages**: root directory `apps/site`, build command
  `npm run build`, output directory `dist`.
- **GitHub Pages**: build in a workflow and upload `apps/site/dist` with
  `actions/upload-pages-artifact`.

Set `PUBLIC_APP_URL` in the host's build environment if the merchant app is
not at `https://app.trybargain.co`. Pages are built as `faq/index.html` and
linked without a trailing slash (`/faq`); `404.html` is the not-found page.
Outside Vercel, the analytics script request (`/_vercel/insights/script.js`)
simply 404s and nothing is tracked.
