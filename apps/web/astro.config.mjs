// @ts-check

import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"
import { loadEnv } from "vite"
import react from "@astrojs/react"
import sitemap from "@astrojs/sitemap"

const { PUBLIC_SITE_URL } = loadEnv(
  process.env.NODE_ENV ?? "development",
  process.cwd(),
  ""
)

// https://astro.build/config
export default defineConfig({
  site: PUBLIC_SITE_URL || "http://localhost:4321",
  // Static HTML (the default): every page is prerendered at build time.
  output: "static",
  // URLs are /faq, /privacy-policy (as before); keeps sitemap and canonical in sync.
  trailingSlash: "never",
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [react(), sitemap()],
})
