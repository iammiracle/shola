import type * as SentryModule from "@sentry/react"
import { env } from "@/lib/env"

let sentry: typeof SentryModule | null = null
let started = false

/**
 * Initialise Sentry in the browser, with the options the Next.js client
 * config used. A no-op on the server and when `VITE_SENTRY_DSN` is empty; the
 * SDK is only downloaded when a DSN is set.
 */
export function initSentry() {
  if (started || typeof window === "undefined" || !env.sentryDsn) return
  started = true

  void import("@sentry/react").then((Sentry) => {
    Sentry.init({
      dsn: env.sentryDsn,
      tracesSampleRate: 1,
      debug: false,
      replaysOnErrorSampleRate: 1.0,
      replaysSessionSampleRate: 0.1,
      integrations: [
        Sentry.browserTracingIntegration(),
        Sentry.replayIntegration({
          maskAllText: true,
          blockAllMedia: true,
        }),
      ],
    })
    sentry = Sentry
  })
}

export function captureException(error: unknown) {
  sentry?.captureException(error)
}
