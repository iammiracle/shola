import { Link, useLocation, useNavigate } from "@tanstack/react-router"
import {
  CaretUpDownIcon,
  ChartBarIcon,
  ChatsIcon,
  CheckIcon,
  CursorClickIcon,
  GearIcon,
  HouseIcon,
  SignOutIcon,
} from "@phosphor-icons/react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useDirection } from "@/components/ui/direction"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from "@/components/ui/sidebar"
import { getStoreLogo } from "@/features/merchant/components/store-logo"
import { useStoreStore } from "@/features/merchant/store/store.store"
import { useLogout } from "@/features/merchant/use-logout"

/** Store navigation (was the fixed sidebar + mobile nav in frame.jsx). */
export function AppSidebar({ storeid }: { storeid: string }) {
  const pathname = useLocation({ select: (location) => location.pathname })
  const direction = useDirection()
  const { setOpenMobile } = useSidebar()
  const logout = useLogout()
  const close = () => setOpenMobile(false)

  const base = `/${storeid}`

  return (
    <Sidebar side={direction === "rtl" ? "right" : "left"}>
      <SidebarHeader>
        <Link to="/" className="flex h-12 items-center px-4">
          <img className="h-8 w-auto" src="/bargain.png" alt="Bargain" />
        </Link>
        <StoreSwitcher storeid={storeid} />
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={pathname === `${base}/overview`}
                  render={
                    <Link
                      to="/$storeid/overview"
                      params={{ storeid }}
                      onClick={close}
                    />
                  }
                >
                  <HouseIcon />
                  Overview
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={pathname === `${base}/bargains`}
                  render={
                    <Link
                      to="/$storeid/bargains"
                      params={{ storeid }}
                      onClick={close}
                    />
                  }
                >
                  <ChatsIcon />
                  Bargains
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton
                  isActive={pathname.startsWith(`${base}/rules`)}
                  render={
                    <Link
                      to="/$storeid/rules"
                      params={{ storeid }}
                      onClick={close}
                    />
                  }
                >
                  <CursorClickIcon />
                  Rules
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                {/* Placeholder, not built yet (was commented out in frame.jsx). */}
                <SidebarMenuButton disabled aria-disabled>
                  <ChartBarIcon />
                  Analytics
                </SidebarMenuButton>
                <SidebarMenuBadge>Soon</SidebarMenuBadge>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarSeparator />
      </SidebarContent>

      <SidebarFooter className="border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={pathname === `${base}/settings`}
              render={
                <Link
                  to="/$storeid/settings"
                  params={{ storeid }}
                  search={{ tab: "profile" }}
                  onClick={close}
                />
              }
            >
              <GearIcon />
              Account Settings
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={logout}>
              <SignOutIcon />
              Logout
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}

/** Switch between the user's stores (same action as the store picker at /). */
function StoreSwitcher({ storeid }: { storeid: string }) {
  const navigate = useNavigate()
  const storeDetails = useStoreStore((state) => state.storeDetails)
  const active =
    storeDetails?.find((store) => store?.slug === storeid) ?? storeDetails?.[0]

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<SidebarMenuButton size="lg" />}
            disabled={!storeDetails?.length}
          >
            <Avatar className="size-8">
              <AvatarImage src={getStoreLogo(active?.type)} alt="" />
              <AvatarFallback>{active?.name?.slice(0, 2)}</AvatarFallback>
            </Avatar>
            <div className="grid min-w-0 flex-1 text-start text-sm leading-tight">
              <span className="truncate font-medium">{active?.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {active?.url}
              </span>
            </div>
            <CaretUpDownIcon className="ms-auto" />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-56">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Stores</DropdownMenuLabel>
              {storeDetails?.map((store) => (
                <DropdownMenuItem
                  key={store?.slug}
                  onClick={() => {
                    localStorage.setItem("activeShop", store?.url)
                    void navigate({
                      to: "/$storeid/overview",
                      params: { storeid: store?.slug },
                    })
                  }}
                >
                  <Avatar className="size-5">
                    <AvatarImage src={getStoreLogo(store?.type)} alt="" />
                    <AvatarFallback>{store?.name?.slice(0, 1)}</AvatarFallback>
                  </Avatar>
                  <span className="truncate">{store?.name}</span>
                  {store?.slug === active?.slug && (
                    <CheckIcon className="ms-auto" />
                  )}
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
