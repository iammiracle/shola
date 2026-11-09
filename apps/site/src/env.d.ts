interface ImportMetaEnv {
  /** Origin of the merchant app, e.g. https://app.trybargain.co (no trailing slash needed). */
  readonly PUBLIC_APP_URL?: string
  /** Origin serving the Shola widget's `bargain.js`, for the live demo on /shola. */
  readonly PUBLIC_SHOLA_WIDGET_URL?: string
  /** Store URL the /shola demo negotiates for (passed to `Shola.bargain.init`). */
  readonly PUBLIC_SHOLA_DEMO_STORE_URL?: string
  /** Public key of that store (passed to `Shola.bargain.init`). */
  readonly PUBLIC_SHOLA_DEMO_PUBLIC_KEY?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
