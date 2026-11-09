import { useNavigate } from "@tanstack/react-router"
import { useAuthStore } from "@/features/dashboard/store/auth.store"
import { useRulesStore } from "@/features/dashboard/store/rules.store"
import { useStoreStore } from "@/features/dashboard/store/store.store"

/** Clears every store, forgets the active shop and goes to the login page. */
export function useLogout() {
  const navigate = useNavigate()
  const resetAuth = useAuthStore((state) => state.resetAuth)
  const resetStore = useStoreStore((state) => state.resetStore)
  const resetRules = useRulesStore((state) => state.resetRules)
  const resetProductsAndCollections = useRulesStore(
    (state) => state.resetProductsAndCollections
  )

  return () => {
    resetAuth()
    resetStore()
    resetRules()
    resetProductsAndCollections()
    localStorage.removeItem("activeShop")
    void navigate({ to: "/auth/login", replace: true })
  }
}

/** resetAuth + resetStore + resetRules, then replace to /auth/login. */
export function useResetAndGoToLogin() {
  const navigate = useNavigate()
  const resetAuth = useAuthStore((state) => state.resetAuth)
  const resetStore = useStoreStore((state) => state.resetStore)
  const resetRules = useRulesStore((state) => state.resetRules)

  return () => {
    resetAuth()
    resetStore()
    resetRules()
    void navigate({ to: "/auth/login", replace: true })
  }
}
