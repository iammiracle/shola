// @ts-check

import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"
import react from "@astrojs/react"
import sitemap from "@astrojs/sitemap"

// https://astro.build/config
export default defineConfig({
  site: "https://trybargain.co",
  // Static HTML (the default): every page is prerendered at build time.
  output: "static",
  // URLs are /faq, /privacy-policy (as before); keeps sitemap and canonical in sync.
  trailingSlash: "never",
  vite: {
    plugins: [tailwindcss()],
  },
  integrations: [react(), sitemap()],
})
