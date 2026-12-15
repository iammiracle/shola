import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@workspace/ui/components/navigation-menu"

// Desktop navigation (`lg` and up). Rendered to static HTML from Astro, no
// client directive: it is a plain list of links, so it needs no JavaScript.
export function DesktopNav({
  links,
}: {
  links: ReadonlyArray<{ label: string; href: string }>
}) {
  return (
    <NavigationMenu className="hidden lg:absolute lg:inset-y-0 lg:start-1/2 lg:flex lg:-translate-x-1/2">
      <NavigationMenuList className="gap-1 xl:gap-6">
        {links.map((link) => (
          <NavigationMenuItem key={link.label}>
            <NavigationMenuLink
              className="text-base whitespace-nowrap"
              href={link.href}
            >
              {link.label}
            </NavigationMenuLink>
          </NavigationMenuItem>
        ))}
      </NavigationMenuList>
    </NavigationMenu>
  )
}
