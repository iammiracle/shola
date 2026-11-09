const apps = [
  { name: "Shopify", image: "/shopify.svg" },
  {
    name: "Mailchimp",
    image:
      "https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/table-stacked/7/mailchimp-logo.png",
  },
]

/** Logo for a store `type` (shopify, …); Shopify's when unknown. */
export const getStoreLogo = (name?: string) => {
  return (
    apps.find((app) => app.name.toLowerCase() === name?.toLowerCase())?.image ??
    "/shopify.svg"
  )
}
