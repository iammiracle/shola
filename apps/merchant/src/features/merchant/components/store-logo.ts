const apps = [
  { name: "custom", image: "/images/demo/store-logo.svg" },
  { name: "shopify", image: "/shopify.svg" },
  { name: "wordpress", image: "/icon-b.png" },
  { name: "magento", image: "/icon-b.png" },
]

/** Local logo for a store `type`; the Bargain mark when unknown. */
export const getStoreLogo = (name?: string) => {
  return (
    apps.find((app) => app.name.toLowerCase() === name?.toLowerCase())?.image ??
    "/icon-b.png"
  )
}
