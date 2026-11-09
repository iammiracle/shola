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
  { label: "Pricing", href: "/#pricing" },
  { label: "Support", href: "/" },
  { label: "FAQs", href: "/faq" },
  { label: "Privacy Policy", href: "/privacy-policy" },
] as const
