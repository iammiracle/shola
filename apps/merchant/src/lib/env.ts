declare global {
  interface ImportMetaEnv {
    /** Base URL of the api, ending in `/api/v1/`. Endpoints are appended directly. */
    readonly VITE_API_URL?: string
    /** Sentry DSN. Sentry stays disabled when this is empty. */
    readonly VITE_SENTRY_DSN?: string
    /** The marketing site (terms, privacy, "back to site" links). */
    readonly VITE_SITE_URL?: string
    /** The widget script merchants embed on non-Shopify sites (built by apps/widget). */
    readonly VITE_WIDGET_URL?: string
    /** Optional embed URL for the overview page video (e.g. a Vimeo player URL). */
    readonly VITE_DEMO_VIDEO_URL?: string
  }
}

const devWidgetUrl = import.meta.env.DEV
  ? "http://localhost:8080/bargain-widget.js"
  : ""

export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? "",
  sentryDsn: import.meta.env.VITE_SENTRY_DSN ?? "",
  siteUrl: (import.meta.env.VITE_SITE_URL || "").replace(/\/+$/, ""),
  /** Full URL of the widget script, e.g. http://localhost:8080/bargain-widget.js */
  widgetUrl: import.meta.env.VITE_WIDGET_URL || devWidgetUrl,
  /** Optional embed URL for the overview page video. */
  demoVideoUrl: import.meta.env.VITE_DEMO_VIDEO_URL || "",
} as const

/** The api's origin (VITE_API_URL without the trailing `/api/v1/`), or "" when unset. */
export const apiOrigin = (apiUrl: string = env.apiUrl) =>
  apiUrl
    .trim()
    .replace(/\/+$/, "")
    .replace(/\/api\/v1$/, "")
