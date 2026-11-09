import { Outlet, createFileRoute } from "@tanstack/react-router"
import { Analytics } from "@vercel/analytics/react"
import { SITE_TITLE, siteMeta } from "@/lib/seo"

// Pathless layout for the marketing pages (was the `(marketing)` route group).
export const Route = createFileRoute("/_marketing")({
  head: () => ({ meta: siteMeta(SITE_TITLE) }),
  component: MarketingLayout,
})

function MarketingLayout() {
  return (
    <>
      <Outlet />
      <Analytics />
    </>
  )
}
