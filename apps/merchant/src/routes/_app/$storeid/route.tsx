import { useEffect } from "react"
import {
  Link,
  Outlet,
  createFileRoute,
  notFound,
  useLocation,
} from "@tanstack/react-router"

import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@workspace/ui/components/sidebar"
import { AppSidebar } from "@/features/merchant/components/app-sidebar"
import notification from "@/features/merchant/components/notification"
import { UserMenu } from "@/features/merchant/components/user-menu"
import { useAuthStore } from "@/features/merchant/store/auth.store"
import { useStoreStore } from "@/features/merchant/store/store.store"
import { useResetAndGoToLogin } from "@/features/merchant/use-logout"

// Store slugs are uuid hex strings, so these can never be one. They are the
// old web app's top-level pages (now on the marketing site or gone) plus
// `/auth` itself; without this they would be taken for a store and bounced
// around. Show the not-found page instead.
const RESERVED = new Set(["auth", "dashboard", "faq", "privacy-policy"])

// The store shell (was frame.jsx, rendered by every store page).
export const Route = createFileRoute("/_app/$storeid")({
  beforeLoad: ({ params }) => {
    if (RESERVED.has(params.storeid)) throw notFound()
  },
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
    <SidebarProvider className="h-dvh overflow-hidden">
      <AppSidebar storeid={storeid} />
      <SidebarInset className="h-full min-h-0 min-w-0 overflow-hidden">
        <header className="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 border-b bg-background px-4">
          <SidebarTrigger className="-ms-1" />
          <Link to="/" className="flex items-center md:hidden">
            <img className="h-8 w-auto" src="/shola-badge.webp" alt="Shola" />
          </Link>
          <div className="ms-auto flex items-center">
            <UserMenu storeid={storeid} />
          </div>
        </header>
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
