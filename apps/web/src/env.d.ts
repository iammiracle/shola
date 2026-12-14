interface ImportMetaEnv {
  /** Public origin of this site, e.g. https://example.com (no trailing slash). */
  readonly PUBLIC_SITE_URL?: string
  /** Origin of the merchant app, e.g. http://localhost:3000 (no trailing slash needed). */
  readonly PUBLIC_APP_URL?: string
  /** Origin serving Bargain's widget (bargain-widget.js), for the demo store. */
  readonly PUBLIC_WIDGET_URL?: string
  /** API origin for the demo store chat (defaults to http://localhost:8000 in dev). */
  readonly PUBLIC_DEMO_API_URL?: string
  /** Bargain store slug the demo store negotiates for (defaults to the seeded demo store). */
  readonly PUBLIC_DEMO_STORE_SLUG?: string
  /** Pricing-rule slug the demo store uses (defaults to the seeded demo rule). */
  readonly PUBLIC_DEMO_RULE_SLUG?: string
  /** Contact email shown on the privacy policy page (optional). */
  readonly PUBLIC_CONTACT_EMAIL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
