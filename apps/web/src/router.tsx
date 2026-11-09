import {
  createRouter as createTanStackRouter,
  parseSearchWith,
  stringifySearchWith,
} from "@tanstack/react-router"
import { routeTree } from "./routeTree.gen"
import { initSentry } from "@/lib/sentry"

export function getRouter() {
  const router = createTanStackRouter({
    routeTree,

    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,

    // Keep query values as plain strings (like Next's useSearchParams), so a
    // numeric-looking `?token=` is never turned into a number.
    parseSearch: parseSearchWith((value) => value),
    stringifySearch: stringifySearchWith(JSON.stringify),
  })

  // Browser only, and a no-op without VITE_SENTRY_DSN.
  initSentry()

  return router
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
