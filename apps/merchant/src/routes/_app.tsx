import { Outlet, createFileRoute } from "@tanstack/react-router"

import { Toaster } from "@workspace/ui/components/toast"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import { RoutePendingBar } from "@/features/merchant/components/route-pending-bar"

// Pathless layout for every page of the app (it adds no URL segment). The
// pages read localStorage (zustand persist) and `window`, so they render on
// the client only, like the old "use client" pages.
export const Route = createFileRoute("/_app")({
  ssr: false,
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
