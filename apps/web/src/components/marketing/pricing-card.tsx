import type { Icon } from "@phosphor-icons/react"
import {
  ChartLineUpIcon,
  ChatsCircleIcon,
  CloudIcon,
  CubeIcon,
  ShareNetworkIcon,
  UserIcon,
} from "@phosphor-icons/react"

import { Card, CardContent } from "@workspace/ui/components/card"
import { Hatch } from "./hatch"

// The pricing feature card. Rendered to static HTML from Astro (no client
// directive); it is a React component only because it composes Card.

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
  icon: FeatureIcon,
  title,
  description,
}: {
  icon: Icon
  title: string
  description: string
}) {
  return (
    <div className="flex items-center gap-4">
      <div className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border bg-background [&_svg]:size-5">
        <FeatureIcon />
      </div>
      <div>
        <p className="text-lg font-bold">{title}</p>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}

export function PricingCard() {
  return (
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
  )
}
