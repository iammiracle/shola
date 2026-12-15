import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { getStoreLogo } from "@/features/merchant/components/store-logo"

type StoreLike = { name?: string | null; type?: string | null } | null | undefined

/** Store avatar. Demo/custom stores get a gradient mark with their initial. */
export function StoreAvatar({
  store,
  className = "size-8",
}: {
  store: StoreLike
  className?: string
}) {
  const type = String(store?.type ?? "").toLowerCase()
  if (type === "custom" || !type) {
    const initial = (store?.name?.trim()?.[0] ?? "D").toUpperCase()
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#0ea5e9,#8b5cf6,#10b981)] text-xs font-semibold text-white ${className}`}
      >
        {initial}
      </span>
    )
  }

  return (
    <Avatar className={className}>
      <AvatarImage src={getStoreLogo(store?.type ?? undefined)} alt="" />
      <AvatarFallback>{store?.name?.slice(0, 2)}</AvatarFallback>
    </Avatar>
  )
}
