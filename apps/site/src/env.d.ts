interface ImportMetaEnv {
  /** Origin of the merchant app, e.g. https://app.trybargain.co (no trailing slash needed). */
  readonly PUBLIC_APP_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
