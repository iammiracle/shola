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
import { useStoreGuard } from "@/features/merchant/use-store-guard"
import { env } from "@/lib/env"

export const Route = createFileRoute("/_app/$storeid/overview")({
  head: () => ({
    meta: [{ title: "Bargain / Overview" }],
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
                {env.demoVideoUrl ? (
                  <iframe
                    src={env.demoVideoUrl}
                    allow="autoplay; fullscreen; picture-in-picture"
                    className="absolute inset-0 size-full rounded-sm border-0"
                    title="Bargain Setup"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-sm border bg-muted text-center">
                    <div
                      className="h-1 w-20 rounded-full"
                      style={{
                        background:
                          "linear-gradient(90deg, #0ea5e9, #8b5cf6, #10b981)",
                      }}
                    />
                    <p className="font-heading text-lg font-semibold">
                      Bargain setup video
                    </p>
                    <p className="max-w-sm text-sm text-muted-foreground">
                      Set <code>VITE_DEMO_VIDEO_URL</code> to the embed URL of
                      your demo video to show it here.
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="col-span-6 xl:col-span-2">
              <Card className="relative overflow-hidden bg-slate-950 text-center text-white">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:18px_18px]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 -bottom-20 size-64 rounded-full bg-gradient-to-tr from-sky-500/40 via-violet-500/30 to-transparent blur-2xl"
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
