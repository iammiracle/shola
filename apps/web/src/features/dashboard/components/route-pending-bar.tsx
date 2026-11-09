import { useRouterState } from "@tanstack/react-router"
import { cn } from "@/lib/utils"

/**
 * Slim top bar shown while the router is resolving a navigation. Replaces
 * nextjs-toploader.
 */
export function RoutePendingBar() {
  const pending = useRouterState({ select: (s) => s.status === "pending" })

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-primary transition-[transform,opacity] duration-300 ease-out rtl:origin-right",
        pending ? "scale-x-75 opacity-100" : "scale-x-100 opacity-0"
      )}
    />
  )
}
