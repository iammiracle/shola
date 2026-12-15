import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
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
    return (
      <span
        aria-hidden="true"
        className={`inline-block shrink-0 rounded-full bg-[linear-gradient(135deg,#0ea5e9,#8b5cf6,#10b981)] ${className}`}
      />
    )
  }

  return (
    <Avatar className={className}>
      <AvatarImage src={getStoreLogo(store?.type ?? undefined)} alt="" />
      <AvatarFallback>{store?.name?.slice(0, 2)}</AvatarFallback>
    </Avatar>
  )
}
