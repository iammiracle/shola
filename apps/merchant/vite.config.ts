import { defineConfig } from "vite"
import { devtools } from "@tanstack/devtools-vite"
import { tanstackStart } from "@tanstack/react-start/plugin/vite"
import viteReact from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    tailwindcss(),
    tanstackStart({
      // Every page is client-only (`ssr: false`), so build a static SPA: the
      // root shell is prerendered to dist/client/index.html and the router
      // takes over in the browser. Host dist/client on any static host with
      // a fallback from unknown paths to /index.html.
      spa: {
        enabled: true,
        prerender: { outputPath: "/index", crawlLinks: false },
      },
    }),
    viteReact(),
  ],
})

export default config
