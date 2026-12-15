import { useState } from "react"
import { useNavigate } from "@tanstack/react-router"
import { PlusIcon } from "@phosphor-icons/react"

import { Button } from "@workspace/ui/components/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { RadioGroup, RadioGroupItem } from "@workspace/ui/components/radio-group"
import { Spinner } from "@workspace/ui/components/spinner"
import notification from "@/features/merchant/components/notification"
import { allowDecimalKeys } from "@/features/merchant/rules/labels"
import { useRulesStore } from "@/features/merchant/store/rules.store"

const scopes = [
  {
    value: "PRODUCTS",
    label: "Products",
    description: "Customers can bargin on products you want",
  },
  {
    value: "COLLECTIONS",
    label: "Product Collections",
    description: "Customers can bargin on collections",
  },
  {
    value: "CART",
    label: "Cart",
    description: "Bargin will be applied on your cart",
  },
]

/** "Quick Create" rule dialog. Closing it refreshes the rules list. */
export function QuickCreateDialog({
  storeid,
  onClose,
}: {
  storeid: string
  onClose: () => void
}) {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [scope, setScope] = useState("PRODUCTS")
  const [threshold, setThreshold] = useState<number | string>(10)
  const [loading, setLoading] = useState(false)

  const createRule = useRulesStore((state) => state.createRule)
  const navigate = useNavigate()

  const create = (e: React.MouseEvent) => {
    e.preventDefault()
    setLoading(true)
    const body = {
      name,
      scope,
      threshold,
      objective: "INCREASE_CONVERSION",
      items: [],
    }

    createRule(body)
      .then((res) => {
        notification({
          message: "Rule created successfully.",
          status: "success",
        })
        void navigate({
          to: "/$storeid/rules/$slug",
          params: { storeid, slug: res?.data?.slug as string },
        })
      })
      .catch((error: Error) => {
        notification({
          message: error?.message ?? "Error creating rule. Please try again.",
          status: "error",
        })
      })
      .finally(() => {
        setLoading(false)
      })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) onClose()
      }}
    >
      <DialogTrigger render={<Button />}>
        <PlusIcon data-icon="inline-start" />
        Quick Create
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Quick Create</DialogTitle>
          <DialogDescription className="sr-only">
            Create a bargain rule
          </DialogDescription>
        </DialogHeader>

        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="name">Rule Name</FieldLabel>
            <Input
              type="text"
              name="name"
              id="name"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>

          <FieldSet>
            <FieldLegend variant="label">
              Where do you want to bargin?
            </FieldLegend>
            <RadioGroup
              value={scope}
              onValueChange={(v) => setScope(v as string)}
            >
              {scopes.map((option) => (
                <Field
                  key={option.value}
                  orientation="horizontal"
                  data-disabled
                >
                  <RadioGroupItem
                    value={option.value}
                    id={option.value.toLowerCase()}
                    disabled
                  />
                  <FieldContent>
                    <FieldLabel htmlFor={option.value.toLowerCase()}>
                      {option.label}
                    </FieldLabel>
                    <FieldDescription>{option.description}</FieldDescription>
                  </FieldContent>
                </Field>
              ))}
            </RadioGroup>
          </FieldSet>

          <Field>
            <FieldLabel htmlFor="threshold">Discount Threshold</FieldLabel>
            <Input
              type="number"
              name="threshold"
              inputMode="numeric"
              id="threshold"
              value={threshold}
              onKeyDown={allowDecimalKeys}
              onChange={(e) => setThreshold(e.target.value)}
            />
          </Field>
        </FieldGroup>

        <DialogFooter>
          <Button
            type="button"
            className="w-full"
            size="lg"
            disabled={!name || !scope || !threshold || loading}
            onClick={create}
          >
            {loading && <Spinner data-icon="inline-start" />}
            Create Rule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
