// Site-wide constants: SEO (ported from apps/web `src/lib/seo.ts`), the
// merchant app URL, and the marketing navigation.

export const SITE_URL = "https://trybargain.co"
export const SITE_NAME = "Bargain"
export const SITE_TITLE =
  "Bargain: AI-Powered Win-Win Negotiation Chatbot for E-Commerce and B2B Sales"
export const SITE_DESCRIPTION =
  "Boost your sales with AI negotiation techniques that create win-win deals for online retailers and customers"
export const SITE_IMAGE =
  "https://ik.imagekit.io/vpmuiyu4v/87e83389-5142-4b74-bdd7-3f37a367a31c.jpeg?updatedAt=1704802174585"
export const SITE_KEYWORDS = [
  "negotiation",
  "chatbot",
  "e-commerce",
  "b2b",
  "sales",
  "ai",
]

/** The merchant app (dashboard, auth) lives on its own domain. */
export const APP_URL = (
  import.meta.env.PUBLIC_APP_URL || "https://app.trybargain.co"
).replace(/\/+$/, "")

export const LOGIN_URL = `${APP_URL}/auth/login`
export const SIGNUP_URL = `${APP_URL}/auth/signup`

export const NAV_LINKS = [
  { label: "Features", href: "/#features" },
  { label: "Shola", href: "/shola" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Support", href: "/" },
  { label: "FAQs", href: "/faq" },
  { label: "Privacy Policy", href: "/privacy-policy" },
] as const

// Shola: Bargain's AI sales agent, the negotiator persona that talks to
// shoppers. Copy and SEO carried over from the getshola.com landing page.
export const SHOLA_TITLE =
  "Meet Shola: Bargain's AI negotiator that closes more sales"
export const SHOLA_DESCRIPTION =
  "Shola is Bargain's AI sales agent, an AI that closes more sales for your online store: it negotiates with shoppers in real time, offers personalized discounts and helps you recover abandoned carts."
export const SHOLA_KEYWORDS = [
  "shola",
  "ai sales agent",
  "ai negotiator",
  "price negotiation",
  "personalized discounts",
  "abandoned cart recovery",
  "shopify",
  ...SITE_KEYWORDS,
]

/**
 * Live demo on /shola: Bargain's widget (`window.Bargain.init`) is loaded only
 * when widgetUrl, storeSlug and productId are set at build time. Otherwise the
 * demo shows the product card and an example conversation, with no widget script.
 */
export const SHOLA_DEMO = {
  /** Origin serving Bargain's widget (`bargain-widget.js`), e.g. https://widget.trybargain.co */
  widgetUrl: (import.meta.env.PUBLIC_WIDGET_URL || "").replace(/\/+$/, ""),
  /** API origin for the demo chat; empty uses the widget's default (https://api.trybargain.co). */
  apiUrl: (import.meta.env.PUBLIC_DEMO_API_URL || "").replace(/\/+$/, ""),
  /** Bargain store slug and product id the demo negotiates for (the store needs an active rule covering it). */
  storeSlug: import.meta.env.PUBLIC_DEMO_STORE_SLUG || "",
  productId: import.meta.env.PUBLIC_DEMO_PRODUCT_ID || "",
  productPrice: "89.99",
}
