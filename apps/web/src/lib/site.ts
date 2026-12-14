// Site-wide constants: SEO, the merchant app URL, and the marketing navigation.
// Deployment URLs come from env so no host is hardcoded into the pages.

const env = import.meta.env
const stripSlash = (url: string) => url.replace(/\/+$/, "")

/** Public origin of this site (canonical URLs, sitemap). Falls back to localhost in dev. */
export const SITE_URL = stripSlash(
  env.PUBLIC_SITE_URL || (env.DEV ? "http://localhost:4321" : "")
)

/** The merchant app (dashboard, auth) origin. No link is shown when unset. */
export const APP_URL = stripSlash(
  env.PUBLIC_APP_URL || (env.DEV ? "http://localhost:3000" : "")
)

export const HAS_APP_URL = Boolean(APP_URL)
export const LOGIN_URL = APP_URL ? `${APP_URL}/auth/login` : ""
export const SIGNUP_URL = APP_URL ? `${APP_URL}/auth/signup` : ""

export const SITE_NAME = "Bargain"
export const SITE_TITLE =
  "Bargain: AI-Powered Win-Win Negotiation Chatbot for E-Commerce and B2B Sales"
export const SITE_DESCRIPTION =
  "Boost your sales with AI negotiation techniques that create win-win deals for online retailers and customers"
export const SITE_IMAGE = "/bargain.png"
export const SITE_KEYWORDS = [
  "negotiation",
  "chatbot",
  "e-commerce",
  "b2b",
  "sales",
  "ai",
]

/** Contact email shown on the privacy policy page (optional). */
export const CONTACT_EMAIL = env.PUBLIC_CONTACT_EMAIL || ""

export const NAV_LINKS = [
  { label: "Features", href: "/#features" },
  { label: "Bargain AI", href: "/bargain-ai" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Support", href: "/" },
] as const

// Bargain AI, the AI sales agent that talks to shoppers.
export const BARGAIN_AI_TITLE =
  "Bargain AI: the AI sales agent that closes more sales"
export const BARGAIN_AI_DESCRIPTION =
  "Bargain AI chats with shoppers in real time, negotiates prices within the limits you set, and helps recover abandoned carts."
export const BARGAIN_AI_KEYWORDS = [
  "bargain ai",
  "ai sales agent",
  "price negotiation",
  "personalized discounts",
  "abandoned cart recovery",
  ...SITE_KEYWORDS,
]

/**
 * Demo storefront (`/bargain-ai`). The widget and API origins come from env;
 * in dev they default to the local widget and API dev servers. The store and
 * rule slugs default to the ids created by apps/api/examples/seed_demo.py.
 */
export const DEMO_STORE = {
  widgetUrl: stripSlash(
    env.PUBLIC_WIDGET_URL || (env.DEV ? "http://localhost:8080" : "")
  ),
  apiUrl: stripSlash(
    env.PUBLIC_DEMO_API_URL || (env.DEV ? "http://localhost:8000" : "")
  ),
  storeSlug: env.PUBLIC_DEMO_STORE_SLUG || "f9cb5b906fde46",
  ruleSlug: env.PUBLIC_DEMO_RULE_SLUG || "2664ac42bba148",
}
