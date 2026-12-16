import { useState } from "react"
import { ListIcon } from "@phosphor-icons/react"

import { Button } from "@workspace/ui/components/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@workspace/ui/components/sheet"

// Mobile navigation (below `lg`). The only React island in the header: it is
// hydrated with `client:media`, so desktop visitors never download it.
export function MobileMenu({
  links,
  loginUrl,
  signupUrl,
}: {
  links: ReadonlyArray<{ label: string; href: string }>
  loginUrl: string
  signupUrl: string
}) {
  const [open, setOpen] = useState(false)

  return (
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
              src="/shola-logo.svg"
              alt="Shola"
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
              render={<a href={link.href} onClick={() => setOpen(false)} />}
            >
              {link.label}
            </Button>
          ))}
        </nav>
        <SheetFooter>
          {loginUrl && signupUrl ? (
            <>
              <Button
                variant="outline"
                nativeButton={false}
                render={<a href={loginUrl} />}
              >
                Login
              </Button>
              <Button nativeButton={false} render={<a href={signupUrl} />}>
                Get Started
              </Button>
            </>
          ) : (
            <Button nativeButton={false} render={<a href="/demo" />}>
              Try the demo
            </Button>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}
