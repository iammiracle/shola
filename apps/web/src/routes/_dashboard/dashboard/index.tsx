import { useEffect } from "react"
import { createFileRoute, useNavigate } from "@tanstack/react-router"

import StoreModal from "@/features/dashboard/components/store-modal"
import { tokenSearch } from "@/features/dashboard/search"
import { useAuthStore } from "@/features/dashboard/store/auth.store"
import { useRulesStore } from "@/features/dashboard/store/rules.store"
import { useStoreStore } from "@/features/dashboard/store/store.store"
import { useResetAndGoToLogin } from "@/features/dashboard/use-logout"

// Picks the user's store: straight through when there is one (or after a
// passwordless `?token=` login), otherwise shows the store picker.
export const Route = createFileRoute("/_dashboard/dashboard/")({
  validateSearch: tokenSearch,
  component: Home,
})

function Home() {
  const { token } = Route.useSearch()
  const navigate = useNavigate()

  const user_data = useAuthStore((state) => state.user_data)
  const storeDetails = useStoreStore((state) => state.storeDetails)
  const getUserDetailsFromPasswordless = useAuthStore(
    (state) => state.getUserDetailsFromPasswordless
  )
  const resetRules = useRulesStore((state) => state.resetRules)
  const resetProductsAndCollections = useRulesStore(
    (state) => state.resetProductsAndCollections
  )
  const resetAndGoToLogin = useResetAndGoToLogin()

  useEffect(() => {
    resetProductsAndCollections()
    resetRules()
  }, [])

  useEffect(() => {
    if (!token) return
    localStorage.clear()
    getUserDetailsFromPasswordless(token).catch((err) => {
      console.log(err)
      resetAndGoToLogin()
    })
  }, [token])

  useEffect(() => {
    if (user_data && storeDetails && token) {
      void navigate({
        to: "/dashboard/$storeid",
        params: { storeid: storeDetails[0]?.slug },
        replace: true,
      })
    }
  }, [user_data, storeDetails, token, navigate])

  // go to store if only has one store
  useEffect(() => {
    if (user_data && storeDetails && storeDetails?.length === 1) {
      void navigate({
        to: "/dashboard/$storeid",
        params: { storeid: storeDetails[0]?.slug },
        replace: true,
      })
    }
  }, [user_data, storeDetails, navigate])

  useEffect(() => {
    // Same two timers as before (the first case is a subset of the second).
    const timers: Array<ReturnType<typeof setTimeout>> = []
    if (!user_data && !storeDetails && !token) {
      timers.push(
        setTimeout(() => {
          void navigate({ to: "/auth/login", replace: true })
        }, 2000)
      )
    }
    if (!user_data) {
      timers.push(
        setTimeout(() => {
          void navigate({ to: "/auth/login", replace: true })
        }, 2000)
      )
    }
    return () => timers.forEach(clearTimeout)
  }, [user_data, storeDetails, token, navigate])

  return (
    <section className="relative size-full bg-background py-10 sm:py-16 lg:py-24">
      <StoreModal
        storeDetails={storeDetails}
        firstName={user_data?.data?.data?.first_name ?? ""}
        isLoading={
          !storeDetails ||
          !user_data ||
          !!token ||
          (!!user_data && storeDetails?.length === 1)
        }
      />
    </section>
  )
}
