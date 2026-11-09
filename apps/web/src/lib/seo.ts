// Meta tags ported from the two Next.js root layouts (`metadata` exports).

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

/** `<title>` plus the description, OpenGraph and Twitter tags both layouts shared. */
export function siteMeta(title: string) {
  return [
    { title },
    { name: "description", content: SITE_DESCRIPTION },
    { name: "application-name", content: SITE_NAME },
    { name: "keywords", content: SITE_KEYWORDS.join(",") },
    { property: "og:title", content: SITE_TITLE },
    { property: "og:description", content: SITE_DESCRIPTION },
    { property: "og:url", content: SITE_URL },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "en_US" },
    { property: "og:image", content: SITE_IMAGE },
    { property: "og:image:width", content: "800" },
    { property: "og:image:height", content: "600" },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: SITE_TITLE },
    { name: "twitter:description", content: SITE_DESCRIPTION },
    { name: "twitter:image", content: SITE_IMAGE },
  ]
}
