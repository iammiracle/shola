declare global {
  interface ImportMetaEnv {
    /** Base URL of the api, ending in `/api/v1/`. Endpoints are appended directly. */
    readonly VITE_API_URL?: string
    /** Sentry DSN. Sentry stays disabled when this is empty. */
    readonly VITE_SENTRY_DSN?: string
    /** The marketing site (terms, privacy, "back to site" links). */
    readonly VITE_SITE_URL?: string
  }
}

export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? "",
  sentryDsn: import.meta.env.VITE_SENTRY_DSN ?? "",
  siteUrl: (import.meta.env.VITE_SITE_URL || "https://trybargain.co").replace(
    /\/+$/,
    ""
  ),
} as const
