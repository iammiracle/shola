import { useEffect } from "react"
import { useNavigate } from "@tanstack/react-router"
import { useStoreStore } from "@/features/dashboard/store/store.store"

/**
 * Sends the user to their active store when the URL's `storeid` isn't it.
 * `strict` (bargains, rules, settings) requires it to be the active store;
 * otherwise (overview) any of the user's stores is accepted.
 */
export function useStoreGuard(
  storeid: string,
  { strict }: { strict: boolean }
) {
  const navigate = useNavigate()
  const storeDetails = useStoreStore((state) => state.storeDetails)

  useEffect(() => {
    if (!storeDetails || !storeid || !storeDetails[0]) return
    const activeSlug = storeDetails[0]?.slug
    const allowed = strict
      ? storeid === activeSlug
      : storeDetails.map((store) => store?.slug).includes(storeid)
    if (!allowed && activeSlug) {
      void navigate({
        to: "/dashboard/$storeid",
        params: { storeid: activeSlug },
        replace: true,
      })
    }
  }, [storeid, storeDetails, strict, navigate])
}
