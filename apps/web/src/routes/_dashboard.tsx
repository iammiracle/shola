import { Outlet, createFileRoute } from "@tanstack/react-router"

import { Toaster } from "@/components/ui/toast"
import { TooltipProvider } from "@/components/ui/tooltip"
import { PageLoader } from "@/features/dashboard/components/page-loader"
import { RoutePendingBar } from "@/features/dashboard/components/route-pending-bar"
import { siteMeta } from "@/lib/seo"

// Pathless layout for /auth/* and /dashboard/* (was the `(dashboard)` route
// group). Everything below reads localStorage (zustand persist) and `window`,
// so it renders on the client only, like the old "use client" pages.
export const Route = createFileRoute("/_dashboard")({
  ssr: false,
  head: () => ({ meta: siteMeta("Bargain") }),
  pendingComponent: PageLoader,
  component: DashboardLayout,
})

function DashboardLayout() {
  return (
    <TooltipProvider>
      <RoutePendingBar />
      <Outlet />
      <Toaster />
    </TooltipProvider>
  )
}
