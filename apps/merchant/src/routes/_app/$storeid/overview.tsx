import { Link, createFileRoute } from "@tanstack/react-router"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useStoreGuard } from "@/features/merchant/use-store-guard"

export const Route = createFileRoute("/_app/$storeid/overview")({
  head: () => ({
    meta: [{ title: "Bargain / Overview" }],
  }),
  component: Overview,
})

const steps = [
  {
    title: "1. Create a pricing rule",
    description:
      "Name the rule and set the lowest price you are willing to accept.",
  },
  {
    title: "2. Add products",
    description: "Choose the products covered by the rule.",
  },
  {
    title: "3. Embed the widget",
    description:
      "Copy the embed snippet from the rule page to add the button to your site.",
  },
  {
    title: "4. Let shoppers negotiate",
    description:
      "Bargain AI chats with shoppers, negotiates within your limits and closes the deal.",
  },
]

function Overview() {
  const { storeid } = Route.useParams()
  useStoreGuard(storeid, { strict: false })

  return (
    <section className="py-4 md:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-6">
        <div className="text-center lg:items-start lg:text-start xl:flex">
          <div className="mx-auto mb-4 w-full lg:mx-0 xl:max-w-xs">
            <h2 className="mx-auto w-max text-center font-heading text-2xl leading-[150%] font-bold md:mx-0 md:text-start">
              Set up your store for <br />
              negotiation
            </h2>
          </div>

          <div className="mt-6 w-full md:max-w-xs lg:mx-0 lg:mt-0 lg:max-w-none xl:mx-auto xl:ms-24">
            <p className="text-base font-medium text-muted-foreground">
              Negotiations on your store are guided by rules. Start by creating
              a rule for the products you want shoppers to negotiate on.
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

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <Card key={step.title}>
              <CardHeader>
                <CardTitle className="text-base font-bold">
                  {step.title}
                </CardTitle>
                <CardDescription>{step.description}</CardDescription>
              </CardHeader>
              <CardContent />
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
