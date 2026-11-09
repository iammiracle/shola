import { Outlet, createFileRoute } from "@tanstack/react-router"

import { Toaster } from "@/components/ui/toast"
import { TooltipProvider } from "@/components/ui/tooltip"
import { PageLoader } from "@/features/merchant/components/page-loader"
import { RoutePendingBar } from "@/features/merchant/components/route-pending-bar"

// Pathless layout for every page of the app (it adds no URL segment). The
// pages read localStorage (zustand persist) and `window`, so they render on
// the client only, like the old "use client" pages.
export const Route = createFileRoute("/_app")({
  ssr: false,
  pendingComponent: PageLoader,
  component: AppLayout,
})

function AppLayout() {
  return (
    <TooltipProvider>
      <RoutePendingBar />
      <Outlet />
      <Toaster />
    </TooltipProvider>
  )
}
