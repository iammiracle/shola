import { useEffect, useState } from "react"
import { Link, createFileRoute } from "@tanstack/react-router"
import {
  ArrowUpRightIcon,
  ChartLineUpIcon,
  ChatsCircleIcon,
  CloudIcon,
  CubeIcon,
  PlayIcon,
  ShareNetworkIcon,
  UserIcon,
} from "@phosphor-icons/react"

import Header from "@/features/marketing/header"
import { Hatch } from "@/features/marketing/hatch"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"

export const Route = createFileRoute("/_marketing/")({
  head: () => ({
    scripts: [{ src: "https://player.vimeo.com/api/player.js" }],
  }),
  component: Home,
})

const texts = ["better deals.", "more margins.", "more sales."]

const featuresLeft = [
  {
    icon: CloudIcon,
    title: "Checkout Handshake",
    description: "From chatting to Checkout. ",
  },
  {
    icon: CubeIcon,
    title: "Customizable Button",
    description: "Customize button for your brand.",
  },
  {
    icon: ChatsCircleIcon,
    title: "Live Chat",
    description: "Realtime negotiations.",
  },
]

const featuresRight = [
  {
    icon: UserIcon,
    title: "Unlimited Negotiations",
    description: "No restrictions on negotiations.",
  },
  {
    icon: ChartLineUpIcon,
    title: "Basic Dashboard",
    description: "Easy to use dashboard.",
  },
  {
    icon: ShareNetworkIcon,
    title: "Share Information",
    description: "Review your negotiation chats.",
  },
]

function Feature({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ComponentType
  title: string
  description: string
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border bg-background [&_svg]:size-5">
        <Icon />
      </div>
      <div>
        <p className="text-lg font-bold">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

function Home() {
  const [activeText, setActiveText] = useState(texts[0])
  const [iterationsDone, setIterationsDone] = useState(0)

  // Cycle the headline word every 5s, three rounds, like the old page.
  useEffect(() => {
    if (iterationsDone >= 3) return
    const timer = setTimeout(() => {
      if (activeText === texts[0]) {
        setActiveText(texts[1])
      } else if (activeText === texts[1]) {
        setActiveText(texts[2])
        setIterationsDone((done) => done + 1)
      } else {
        setActiveText(texts[0])
      }
    }, 5000)
    return () => clearTimeout(timer)
  }, [activeText, iterationsDone])

  const goToFrameAndPlay = () => {
    document.getElementById("demo")?.scrollIntoView()
  }

  return (
    <div className="overflow-x-hidden bg-muted">
      <Header />

      <section className="bg-muted pt-12 sm:pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="mt-5 font-heading text-4xl leading-tight font-bold sm:text-5xl sm:leading-tight lg:text-6xl lg:leading-tight">
              Win-Win Negotiation for{" "}
              <span className="relative inline-flex">
                <span className="absolute inset-0 size-full bg-gradient-to-r from-[#44BCFF] via-[#FF44EC] to-[#FF675E] opacity-30 blur-lg" />
                <span
                  className="typing hpc-underlined__text block text-center"
                  id="changingText"
                  key={activeText}
                >
                  {activeText}
                </span>
                <span
                  className="hpc-caret hpc-caret--blink ms-1 hidden md:block"
                  id="hpc_caret"
                />
              </span>
            </h1>

            <div className="mt-9 flex flex-col gap-4 px-8 sm:flex-row sm:items-center sm:justify-center sm:px-0">
              <Button size="lg" className="h-12 px-8 text-lg font-bold">
                Seal Bigger Deals
              </Button>

              <Button
                size="lg"
                variant="outline"
                className="h-12 px-6 text-lg font-bold"
                onClick={() => goToFrameAndPlay()}
              >
                <PlayIcon data-icon="inline-start" />
                Watch bargain demo
              </Button>
            </div>

            <p className="mt-8 text-base text-muted-foreground">
              No Subscription. One Time Payment Per Installation
            </p>
          </div>
        </div>

        <div className="bg-background pb-0 md:my-16">
          <div className="relative">
            <div className="absolute inset-0 h-2/3 bg-muted" />
            <div className="relative mx-auto">
              <div
                id="demo"
                className="relative mx-auto mt-8 flex w-full animate-in items-start justify-center px-4 duration-500 fade-in slide-in-from-bottom-8 sm:px-6 md:h-[650px] lg:mx-auto lg:max-w-6xl lg:px-8"
              >
                <div className="relative size-full pt-[56.25%]">
                  <iframe
                    src="https://player.vimeo.com/video/907821774?badge=0&autopause=0&player_id=0&app_id=58479;background=1"
                    allow="autoplay; fullscreen; picture-in-picture"
                    className="absolute inset-0 size-full border-0"
                    title="Try Bargain"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section
        id="features"
        className="bg-background py-12 sm:py-16 lg:py-20 xl:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-y-12 lg:grid-cols-8 lg:gap-x-16 xl:gap-x-24">
            <div className="lg:col-span-5 xl:pe-24">
              <div className="max-w-lg lg:max-w-none">
                <Badge variant="secondary">CLOSE MORE DEALS FASTER</Badge>
                <h2 className="mt-6 font-heading text-3xl font-semibold tracking-tight sm:text-4xl lg:mt-8 lg:text-5xl">
                  Control Discounting and increase Conversion!
                </h2>
                <p className="mt-4 text-base leading-7 text-muted-foreground lg:mt-6 lg:pe-24 lg:text-lg lg:leading-8">
                  Bargain empowers you to provide personalized e-commerce
                  negotiations for each customer, creating a memorable and
                  engaging shopping experience.
                </p>
              </div>

              <Separator className="mt-8 md:mt-16 xl:mt-24" />
              <div className="grid grid-cols-1 gap-x-16 gap-y-8 pt-8 sm:grid-cols-2">
                <h3 className="text-lg font-medium">
                  Take control of discounting, increase conversions and clear
                  stock.
                </h3>

                <h3 className="text-lg font-medium">
                  Close more deals faster, with better margins and higher
                  conversion rates.
                </h3>
              </div>

              <div className="mt-12">
                <Button variant="link" className="px-0">
                  Start using Bargain
                  <ArrowUpRightIcon data-icon="inline-end" />
                </Button>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-3xl lg:col-span-3">
              <img
                className="size-full rounded-3xl object-cover transition-all duration-300 ease-in hover:scale-105"
                src="https://landingfoliocom.imgix.net/store/collection/saasui/images/features/2/feature-2.svg"
                alt=""
              />
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" className="bg-muted py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="font-heading text-4xl font-bold">Pricing</h2>
          </div>

          <div className="relative mx-auto mt-8 max-w-sm animate-in duration-500 fade-in slide-in-from-bottom-8 md:mt-12 md:max-w-3xl">
            <div className="absolute -inset-4">
              <div className="mx-auto size-full bg-[linear-gradient(90deg,#44ff9a_-0.55%,#44b0ff_22.86%,#8b44ff_48.36%,#ff6644_73.33%,#ebff70_99.34%)] opacity-30 blur-lg" />
            </div>

            <Card className="relative">
              <CardContent className="p-6 md:px-10 md:py-9">
                <div className="grid grid-cols-1 items-center gap-y-9 md:grid-cols-7 md:gap-y-0">
                  <div className="flex flex-col gap-9 md:col-span-3 xl:pe-2">
                    {featuresLeft.map((feature) => (
                      <Feature key={feature.title} {...feature} />
                    ))}
                  </div>

                  <div className="text-muted-foreground/40">
                    <Hatch
                      orientation="vertical"
                      className="mx-auto hidden h-auto w-4 md:block"
                    />
                    <Hatch
                      orientation="horizontal"
                      className="mx-auto block h-4 w-auto md:hidden"
                    />
                  </div>

                  <div className="flex flex-col gap-9 md:col-span-3 xl:ps-2">
                    {featuresRight.map((feature) => (
                      <Feature key={feature.title} {...feature} />
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="mt-8 text-center">
            <p className="text-base font-medium text-muted-foreground">
              All our features are available to all users
            </p>

            <div className="mt-10 flex items-end justify-center">
              <p className="text-lg font-bold text-muted-foreground">$</p>
              <p className="font-heading text-6xl font-bold">9.99</p>
            </div>

            <Button size="lg" className="mt-9 h-12 px-8 text-base font-bold">
              Get started for $9.99 only
            </Button>

            <p className="mt-4 text-sm text-muted-foreground">
              No Subscription. One Time Payment Per Installation
            </p>
          </div>
        </div>
      </section>

      <footer className="bg-background py-12 sm:py-16 lg:py-20 lg:pb-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Link to="/" title="Go home">
            <img
              height={56}
              width={162}
              className="mx-auto h-14 w-auto"
              src="/bargain.png"
              alt=""
            />
          </Link>

          <div className="mt-4 text-muted-foreground/40">
            <Hatch orientation="horizontal" className="mx-auto h-4 w-auto" />
          </div>

          <p className="mt-4 text-center text-base text-muted-foreground">
            © Copyright 2024, All Rights Reserved
          </p>
        </div>
      </footer>
    </div>
  )
}
