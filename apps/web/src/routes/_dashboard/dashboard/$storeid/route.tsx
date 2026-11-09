import { useEffect } from "react"
import {
  Link,
  Outlet,
  createFileRoute,
  useLocation,
} from "@tanstack/react-router"

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { AppSidebar } from "@/features/dashboard/components/app-sidebar"
import notification from "@/features/dashboard/components/notification"
import { UserMenu } from "@/features/dashboard/components/user-menu"
import { useAuthStore } from "@/features/dashboard/store/auth.store"
import { useStoreStore } from "@/features/dashboard/store/store.store"
import { useResetAndGoToLogin } from "@/features/dashboard/use-logout"

// The dashboard shell (was frame.jsx, rendered by every store page).
export const Route = createFileRoute("/_dashboard/dashboard/$storeid")({
  component: Frame,
})

function Frame() {
  const { storeid } = Route.useParams()
  // Each old page mounted its own Frame, so the profile and store list were
  // refreshed on every page visit. Keep that by keying the effects on the path.
  const pathname = useLocation({ select: (location) => location.pathname })

  const user_data = useAuthStore((state) => state.user_data)
  const getLoggedInUser = useAuthStore((state) => state.getLoggedInUser)
  const getStore = useStoreStore((state) => state.getStore)
  const resetAndGoToLogin = useResetAndGoToLogin()

  useEffect(() => {
    if (!user_data?.access_token) {
      const timer = setTimeout(() => {
        resetAndGoToLogin()
      }, 1500)
      return () => clearTimeout(timer)
    }
  }, [user_data])

  useEffect(() => {
    getLoggedInUser().catch((err) => {
      console.error(err)
      resetAndGoToLogin()
    })

    getStore().catch((error: Error) => {
      console.error(error)
      if (error?.message === "Store not found") {
        notification({
          message: "Store not found.",
          status: "error",
        })
        resetAndGoToLogin()
        return
      }
      notification({
        message: error?.message ?? "Error getting store. Please try again.",
        status: "error",
      })
    })
  }, [pathname])

  return (
    <SidebarProvider>
      <AppSidebar storeid={storeid} />
      <SidebarInset className="min-w-0">
        <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger className="-ms-1" />
          <Link to="/dashboard" className="flex items-center md:hidden">
            <img className="h-8 w-auto" src="/icon-b.png" alt="Bargain" />
          </Link>
          <div className="ms-auto flex items-center">
            <UserMenu storeid={storeid} />
          </div>
        </header>
        <div className="flex min-h-0 flex-1 flex-col">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
