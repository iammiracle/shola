import { createFileRoute, redirect } from "@tanstack/react-router"

// `/$storeid` has no page of its own: the store home is its overview.
export const Route = createFileRoute("/_app/$storeid/")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/$storeid/overview",
      params: { storeid: params.storeid },
      replace: true,
    })
  },
})
