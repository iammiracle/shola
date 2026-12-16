import { useNavigate } from "@tanstack/react-router"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Separator } from "@workspace/ui/components/separator"
import { PageLoader } from "@/features/merchant/components/page-loader"
import { StoreAvatar } from "@/features/merchant/components/store-avatar"
import type { Store } from "@/features/merchant/store/types"
import { useLogout } from "@/features/merchant/use-logout"

/** Full-screen store picker shown on /. */
export default function StoreModal({
  storeDetails,
  firstName,
  isLoading,
}: {
  storeDetails: Array<Store> | null
  firstName: string
  isLoading: boolean
}) {
  const logout = useLogout()
  const navigate = useNavigate()

  if (isLoading) {
    return (
      <section className="fixed inset-0 flex items-center justify-center bg-background">
        <PageLoader />
      </section>
    )
  }

  return (
    <section className="fixed inset-0 flex flex-col bg-background">
      <div className="p-4 px-8">
        <img className="h-12 w-auto" src="/shola-logo.svg" alt="" />
      </div>
      <div className="flex flex-1 items-start justify-center overflow-y-auto px-4 py-12 sm:py-16">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <CardTitle className="text-lg">Welcome back, {firstName}</CardTitle>
            <CardDescription>
              Select a store to begin your experience.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col">
              {storeDetails?.map((store, index) => (
                <li key={store?.slug} className="flex flex-col">
                  {index > 0 && <Separator />}
                  <div className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                      <StoreAvatar store={store} className="size-10" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">
                          {store?.name}
                        </p>
                        <p className="mt-1 truncate text-sm text-muted-foreground">
                          {`${store?.url}`}
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => {
                        localStorage.setItem("activeShop", store?.url)
                        void navigate({
                          to: "/$storeid/overview",
                          params: { storeid: store?.slug },
                        })
                      }}
                    >
                      Select Store
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter>
            <Button variant="ghost" onClick={logout}>
              Logout
            </Button>
          </CardFooter>
        </Card>
      </div>
    </section>
  )
}
