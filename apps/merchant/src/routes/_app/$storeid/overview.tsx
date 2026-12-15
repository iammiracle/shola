import { Link, createFileRoute } from "@tanstack/react-router"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { useStoreGuard } from "@/features/merchant/use-store-guard"
import { env } from "@/lib/env"

export const Route = createFileRoute("/_app/$storeid/overview")({
  head: () => ({
    meta: [{ title: "Bargain / Overview" }],
    scripts: [{ src: "https://player.vimeo.com/api/player.js" }],
  }),
  component: Overview,
})

const DEFAULT_VIDEO_URL =
  "https://player.vimeo.com/video/909400192?badge=0&autopause=0&player_id=0&app_id=58479"

function Overview() {
  const { storeid } = Route.useParams()
  useStoreGuard(storeid, { strict: false })
  const videoUrl = env.demoVideoUrl || DEFAULT_VIDEO_URL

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
                render={<Link to="/$storeid/rules" params={{ storeid }} />}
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
                  src={videoUrl}
                  allow="autoplay; fullscreen; picture-in-picture"
                  className="absolute inset-0 size-full border-0"
                  title="Bargain Setup"
                />
              </div>
            </div>

            <div className="col-span-6 xl:col-span-2">
              <Card className="relative overflow-hidden bg-slate-950 text-center text-white">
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
                <CardHeader className="relative px-8 pt-6">
                  <CardTitle className="text-xl font-bold">
                    Get weekly marketing tips, grow your business
                  </CardTitle>
                  <CardDescription className="text-white/70">
                    Boost sales with top negotiation tactics and smart discount
                    strategies.
                  </CardDescription>
                </CardHeader>
                <CardContent className="relative h-[200px]" />
                <CardFooter className="relative border-t-0 px-8">
                  <Button
                    type="button"
                    variant="secondary"
                    className="w-full bg-white text-slate-950 hover:bg-white/90"
                    size="lg"
                  >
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
