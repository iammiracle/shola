import { Link, createFileRoute } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useStoreGuard } from "@/features/dashboard/use-store-guard"

export const Route = createFileRoute("/_dashboard/dashboard/$storeid/")({
  head: () => ({
    meta: [{ title: "Bargain / Overview" }],
    scripts: [{ src: "https://player.vimeo.com/api/player.js" }],
  }),
  component: Overview,
})

function Overview() {
  const { storeid } = Route.useParams()
  useStoreGuard(storeid, { strict: false })

  return (
    <section className="py-4 md:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-6">
        <div className="text-center lg:items-start lg:text-start xl:flex">
          <div className="mx-auto mb-4 w-full lg:mx-0 xl:max-w-xs">
            <h2 className="mx-auto w-max text-center font-heading text-2xl leading-[150%] font-bold md:mx-0 md:text-start">
              Setup your store for <br />
              negotiation
            </h2>
          </div>

          <div className="mt-6 w-full md:max-w-xs lg:mx-0 lg:mt-0 lg:max-w-none xl:mx-auto xl:ms-24">
            <p className="text-base font-medium text-muted-foreground">
              Negotiations on your store are guided by rules. Start creating
              rules
            </p>
            <div className="mt-4">
              <Button
                variant="link"
                className="px-0"
                nativeButton={false}
                render={
                  <Link to="/dashboard/$storeid/rules" params={{ storeid }} />
                }
              >
                View or Create Rules
              </Button>
            </div>
          </div>
        </div>

        <div className="py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 gap-y-8 lg:gap-x-12 xl:grid-cols-6 xl:gap-x-20">
            <div className="col-span-6 xl:col-span-4">
              <div className="relative pt-[54.63%]">
                <iframe
                  src="https://player.vimeo.com/video/909400192?badge=0&autopause=0&player_id=0&app_id=58479"
                  allow="autoplay; fullscreen; picture-in-picture"
                  className="absolute inset-0 size-full border-0"
                  title="Bargain Setup with Shopify"
                />
              </div>
            </div>

            <div className="col-span-6 xl:col-span-2">
              <Card className="relative overflow-hidden text-center">
                <img
                  className="absolute inset-0 size-full object-cover object-top"
                  src="https://landingfoliocom.imgix.net/store/collection/clarity-blog/images/sidebar-newsletter/4/line-pattern.svg"
                  alt=""
                />
                <img
                  className="absolute inset-x-0 bottom-0 w-full object-top xl:object-contain"
                  src="https://landingfoliocom.imgix.net/store/collection/clarity-blog/images/sidebar-newsletter/4/man-1.png"
                  alt=""
                />
                <CardHeader className="relative">
                  <CardTitle className="text-xl font-bold">
                    Get weekly marketing tips, grow your business
                  </CardTitle>
                  <CardDescription>
                    Boost sales with top negotiation tactics and smart discount
                    strategies.
                  </CardDescription>
                </CardHeader>
                <CardContent className="relative h-56" />
                <CardFooter className="relative">
                  <Button type="submit" disabled className="w-full" size="lg">
                    Join Now
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
