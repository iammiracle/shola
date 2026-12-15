import { useNavigate } from "@tanstack/react-router"
import { GearIcon, SignOutIcon } from "@phosphor-icons/react"

import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { useAuthStore } from "@/features/merchant/store/auth.store"
import { generateAvatar } from "@/features/merchant/utils/avatar"
import { useLogout } from "@/features/merchant/use-logout"

/** Profile menu in the top bar (was dropdown.jsx + the header avatar). */
export function UserMenu({ storeid }: { storeid: string }) {
  const navigate = useNavigate()
  const logout = useLogout()
  const user = useAuthStore((state) => state.user_data?.data?.data)

  const fullName = `${user?.first_name ?? ""} ${user?.last_name ?? ""}`.trim()
  const initials =
    `${user?.first_name?.[0] ?? ""}${user?.last_name?.[0] ?? ""}`.toUpperCase()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="lg" />}>
        <Avatar className="size-7">
          {user?.first_name && (
            <AvatarImage
              src={generateAvatar(user?.first_name + " " + user?.last_name)}
              alt={user?.first_name + " " + user?.last_name}
            />
          )}
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <span className="hidden text-sm font-medium md:block">{fullName}</span>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-bold break-all text-foreground">
                {user?.first_name + " " + (user?.last_name ?? "")}
              </span>
              <span>{user?.email}</span>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() =>
              void navigate({
                to: "/$storeid/settings",
                params: { storeid },
                search: { tab: "profile" },
              })
            }
          >
            <GearIcon />
            Account Settings
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={logout}>
            <SignOutIcon />
            Logout
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
