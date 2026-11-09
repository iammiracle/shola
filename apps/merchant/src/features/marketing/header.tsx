import { useState } from "react"
import { Link } from "@tanstack/react-router"
import { ListIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

const links = [
  { label: "Features", to: "/", hash: "features" },
  { label: "Pricing", to: "/", hash: "pricing" },
  { label: "Support", to: "/" },
  { label: "FAQs", to: "/faq" },
  { label: "Privacy Policy", to: "/privacy-policy" },
] as const

export default function Header() {
  const [open, setOpen] = useState(false)

  return (
    <header className="relative py-4 md:py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between">
          <div className="shrink-0">
            <Link to="/" className="flex rounded outline-none" title="Go home">
              <img
                className="h-8 w-auto"
                height={32}
                width={92}
                src="/bargain.png"
                alt=""
              />
            </Link>
          </div>

          <div className="flex lg:hidden">
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger
                render={<Button variant="ghost" size="icon-lg" />}
                aria-label="Open menu"
              >
                <ListIcon />
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle>
                    <img
                      className="h-8 w-auto"
                      height={32}
                      width={92}
                      src="/bargain.png"
                      alt="Bargain"
                    />
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Site navigation
                  </SheetDescription>
                </SheetHeader>
                <nav className="flex flex-col gap-1 px-4">
                  {links.map((link) => (
                    <Button
                      key={link.label}
                      variant="ghost"
                      className="justify-start"
                      nativeButton={false}
                      render={
                        <Link
                          to={link.to}
                          hash={"hash" in link ? link.hash : undefined}
                          onClick={() => setOpen(false)}
                        />
                      }
                    >
                      {link.label}
                    </Button>
                  ))}
                </nav>
                <SheetFooter>
                  <Button
                    variant="outline"
                    nativeButton={false}
                    render={<Link to="/auth/login" />}
                  >
                    Login
                  </Button>
                  <Button>Get Started</Button>
                </SheetFooter>
              </SheetContent>
            </Sheet>
          </div>

          <NavigationMenu className="hidden lg:absolute lg:inset-y-0 lg:start-1/2 lg:flex lg:-translate-x-1/2 rtl:lg:translate-x-1/2">
            <NavigationMenuList className="gap-6">
              {links.map((link) => (
                <NavigationMenuItem key={link.label}>
                  <NavigationMenuLink
                    className="text-base whitespace-nowrap"
                    render={
                      <Link
                        to={link.to}
                        hash={"hash" in link ? link.hash : undefined}
                      />
                    }
                  >
                    {link.label}
                  </NavigationMenuLink>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          <div className="hidden lg:flex lg:items-center lg:justify-center lg:gap-6">
            <Button
              variant="ghost"
              size="lg"
              nativeButton={false}
              render={<Link to="/auth/login" />}
            >
              Login
            </Button>

            <Button size="lg">Get Started</Button>
          </div>
        </div>
      </div>
    </header>
  )
}
