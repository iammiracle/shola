interface ImportMetaEnv {
  /** Origin of the merchant app, e.g. https://app.trybargain.co (no trailing slash needed). */
  readonly PUBLIC_APP_URL?: string
  /** Origin serving Bargain's widget (bargain-widget.js), for the live demo on /ai-negotiator. */
  readonly PUBLIC_WIDGET_URL?: string
  /** API origin for the /ai-negotiator demo chat (defaults to the widget's built-in API URL). */
  readonly PUBLIC_DEMO_API_URL?: string
  /** Bargain store slug the /ai-negotiator demo negotiates for. */
  readonly PUBLIC_DEMO_STORE_SLUG?: string
  /** Product id in that store's active rule. */
  readonly PUBLIC_DEMO_PRODUCT_ID?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
