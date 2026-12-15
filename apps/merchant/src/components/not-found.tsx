import { Link } from "@tanstack/react-router"

import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"
import { env } from "@/lib/env"

/** Unknown URLs, and store URLs that are reserved (see `$storeid/route.tsx`). */
export function NotFound() {
  return (
    <Empty className="min-h-svh">
      <EmptyHeader>
        <EmptyTitle>404</EmptyTitle>
        <EmptyDescription>This page could not be found.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="flex-row justify-center">
        <Button render={<Link to="/" />} nativeButton={false}>
          Go to the app
        </Button>
        {env.siteUrl && (
          <Button
            variant="outline"
            render={<a href={env.siteUrl} />}
            nativeButton={false}
          >
            Bargain website
          </Button>
        )}
      </EmptyContent>
    </Empty>
  )
}
