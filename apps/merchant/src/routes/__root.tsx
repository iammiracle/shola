import { useEffect } from "react"
import {
  HeadContent,
  Link,
  Scripts,
  createRootRoute,
} from "@tanstack/react-router"
import type { ErrorComponentProps } from "@tanstack/react-router"
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools"
import { TanStackDevtools } from "@tanstack/react-devtools"

import appCss from "../styles.css?url"
import { DirectionProvider } from "@/components/ui/direction"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty"
import { captureException } from "@/lib/sentry"
import { useDocumentDirection } from "@/lib/use-document-direction"
import type { Direction } from "@/lib/use-document-direction"

// Content is English, so the default direction is ltr. Set this to "rtl" (and
// `lang`) to flip the whole app, or change `dir` on <html> at runtime: the
// components use logical properties and DirectionProvider follows <html dir>.
const DIRECTION: Direction = "ltr"

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: "/favicon.ico" },
      { rel: "shortcut icon", href: "/favicon.ico" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  notFoundComponent: NotFound,
  errorComponent: RootError,
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir={DIRECTION}>
      <head>
        <HeadContent />
      </head>
      <body>
        <DirectionSync>{children}</DirectionSync>
        <TanStackDevtools
          config={{
            position: "bottom-right",
          }}
          plugins={[
            {
              name: "Tanstack Router",
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}

function DirectionSync({ children }: { children: React.ReactNode }) {
  const direction = useDocumentDirection(DIRECTION)
  return <DirectionProvider direction={direction}>{children}</DirectionProvider>
}

function NotFound() {
  return (
    <Empty className="min-h-svh">
      <EmptyHeader>
        <EmptyTitle>404</EmptyTitle>
        <EmptyDescription>This page could not be found.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button render={<Link to="/" />} nativeButton={false}>
          Go home
        </Button>
      </EmptyContent>
    </Empty>
  )
}

// Replaces Next's global-error.jsx: report to Sentry, show a generic error.
function RootError({ error, reset }: ErrorComponentProps) {
  useEffect(() => {
    captureException(error)
  }, [error])

  return (
    <Empty className="min-h-svh">
      <EmptyHeader>
        <EmptyTitle>Something went wrong</EmptyTitle>
        <EmptyDescription>An unexpected error has occurred.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={reset}>Try again</Button>
      </EmptyContent>
    </Empty>
  )
}
