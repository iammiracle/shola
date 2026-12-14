import { createFileRoute, redirect } from "@tanstack/react-router"

// `/auth` on its own has no page; send people to the login form.
export const Route = createFileRoute("/_app/auth/")({
  beforeLoad: () => {
    throw redirect({ to: "/auth/login", replace: true })
  },
})
