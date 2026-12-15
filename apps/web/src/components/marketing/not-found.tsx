import { Button } from "@workspace/ui/components/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@workspace/ui/components/empty"

// The 404 screen from the old root route. Rendered to static HTML.
export function NotFound() {
  return (
    <Empty className="min-h-svh">
      <EmptyHeader>
        <EmptyTitle>404</EmptyTitle>
        <EmptyDescription>This page could not be found.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button render={<a href="/" />} nativeButton={false}>
          Go home
        </Button>
      </EmptyContent>
    </Empty>
  )
}
