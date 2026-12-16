import { useEffect, useState } from "react"
import { createFileRoute } from "@tanstack/react-router"
import { CheckCircleIcon, XIcon } from "@phosphor-icons/react"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { RadioGroup, RadioGroupItem } from "@workspace/ui/components/radio-group"
import { Separator } from "@workspace/ui/components/separator"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Spinner } from "@workspace/ui/components/spinner"
import notification from "@/features/merchant/components/notification"
import { formatPrice } from "@/features/merchant/rules/format-price"
import { EmbedSnippetCard } from "@/features/merchant/rules/embed-snippet-card"
import { allowDecimalKeys } from "@/features/merchant/rules/labels"
import { TagProductsSheet } from "@/features/merchant/rules/tag-products-sheet"
import { useRulesStore } from "@/features/merchant/store/rules.store"
import { useStoreStore } from "@/features/merchant/store/store.store"
import type { Rule, RuleItem } from "@/features/merchant/store/types"
import { cn } from "@/lib/utils"

export const Route = createFileRoute("/_app/$storeid/rules/$slug")({
  head: () => ({ meta: [{ title: "Shola / View Rule" }] }),
  component: MoreOnRule,
})

const scopeOptions = [
  { value: "PRODUCTS", label: "Products" },
  { value: "COLLECTIONS", label: "Product Collections" },
  { value: "CART", label: "Cart" },
]

const objectiveOptions = [
  { value: "INCREASE_CONVERSION", label: "Increase Conversion" },
  { value: "INCREASE_SALES", label: "Generate More Sales" },
]

function MoreOnRule() {
  const { slug, storeid } = Route.useParams()
  // "shopify" (older api builds and cached store lists say "StoreType.SHOPIFY")
  const isShopifyStore = useStoreStore((state) =>
    String(
      state.storeDetails?.find((store) => store?.slug === storeid)?.type ?? ""
    )
      .toLowerCase()
      .includes("shopify")
  )
  const getRuleById = useRulesStore((state) => state.getRuleById)
  const updateRule = useRulesStore((state) => state.updateRule)

  const [rule, setRule] = useState<Rule | null>(null)
  const [scope, setScope] = useState("")
  const [objective, setObjective] = useState("")
  const [showSelectModal, setShowSelectModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [deletedAllSelected, setDeletedAllSelected] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Array<RuleItem>>([])
  const [allItems, setItems] = useState<Array<RuleItem>>([])
  const [name, setName] = useState("")
  const [threshold, setThreshold] = useState<number | string>("")

  const fetchRule = () => {
    if (!slug) return
    getRuleById(slug)
      .then((res) => {
        setRule(res?.data ?? null)
        setSelectedIds([])
        setDeletedAllSelected(false)
      })
      .catch((error: Error) => {
        setDeletedAllSelected(false)
        console.error(error)
        notification({
          message: error?.message ?? "Error fetching rule. Please try again.",
          status: "error",
        })
      })
  }

  useEffect(() => {
    if (slug) {
      fetchRule()
    }
  }, [slug])

  useEffect(() => {
    if (rule) {
      setScope(rule?.scope.toUpperCase())
      setObjective(rule?.objective.toUpperCase())
      setItems(rule?.items)
      setName(rule?.name)
      setThreshold(rule?.threshold)
    }
  }, [rule])

  const getEmptyMessageBasedOnScope = () => {
    switch (scope.toUpperCase()) {
      case "PRODUCTS":
        return "No products found for this rule"
      case "CATEGORIES":
        return "No categories found for this rule"
      case "COLLECTIONS":
        return "No collections found for this rule"
      case "CART":
        return "No cart found for this rule"

      default:
        return "No products found for this rule"
    }
  }

  const addProductsAction = () => {
    setLoading(true)
    const scopeWasChanged = rule?.scope.toUpperCase() !== scope.toUpperCase()
    const body = {
      items:
        selectedIds?.length > 0 ||
        (selectedIds?.length === 0 && deletedAllSelected)
          ? selectedIds
          : scopeWasChanged
            ? []
            : rule?.items,
      name,
      threshold,
      scope,
      objective,
    }
    updateRule(rule?.slug as string, body)
      .then(() => {
        notification({
          status: "success",
          message: "Rule updated successfully",
        })
        fetchRule()
      })
      .catch((err) => {
        console.error(err)
        notification({
          status: "error",
          message: "Something went wrong",
        })
      })
      .finally(() => {
        setLoading(false)
      })
  }

  const removeFromSelected = (id: string) => {
    setSelectedIds(
      selectedIds.filter((item) => item.id.toString() !== id.toString())
    )
    if (selectedIds.length === 1) {
      setDeletedAllSelected(true)
    }
  }

  // Scope/objective radios are read-only (they were disabled before too);
  // these handlers are kept so re-enabling them is a one-line change.
  const changeScope = (next: string) => {
    setScope(next)
    if (next === "CART") return
    const other = next === "PRODUCTS" ? "COLLECTIONS" : "PRODUCTS"
    // switching away from the saved scope clears the list, back restores it
    if (rule?.scope.toUpperCase() === other && rule?.items?.length > 0) {
      setItems([])
    }
    if (rule?.scope.toUpperCase() === next && rule?.items?.length > 0) {
      setItems(rule?.items)
    }
  }

  const isCollections = scope.toUpperCase() === "COLLECTIONS"
  const unchanged =
    selectedIds.length === 0 &&
    !deletedAllSelected &&
    rule?.name === name &&
    rule?.threshold === threshold &&
    rule?.scope === scope.toLowerCase() &&
    rule?.objective === objective.toLowerCase()

  return (
    <section className="bg-background py-12">
      <div className="mx-auto flex flex-col gap-8 px-4 sm:px-6 lg:px-8 xl:max-w-7xl">
        <div className="flex justify-end">
          <Button
            type="button"
            size="lg"
            onClick={() => addProductsAction()}
            disabled={unchanged || loading}
          >
            {loading && <Spinner data-icon="inline-start" />}
            Save Changes
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-y-10 lg:grid-cols-5 lg:items-start lg:gap-x-12 xl:grid-cols-6 xl:gap-x-16">
          <div className="lg:sticky lg:top-20 lg:order-2 lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-bold">
                  {isCollections ? "Collections" : "Products"}
                </CardTitle>
                {rule?.items && (
                  <CardAction>
                    <Button
                      variant="link"
                      onClick={() => setShowSelectModal(true)}
                    >
                      Add {isCollections ? "Collection(s)" : "Product(s)"}
                    </Button>
                  </CardAction>
                )}
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col">
                  {allItems?.length > 0 &&
                    selectedIds?.length === 0 &&
                    !deletedAllSelected &&
                    allItems?.map((item) => (
                      <SelectedItem
                        key={item.id}
                        item={item}
                        isCategory={isCollections}
                        removeThis={() => {
                          // first remove: keep every item except this one
                          setSelectedIds(
                            allItems?.filter(
                              (x) => x.id.toString() !== item.id.toString()
                            )
                          )
                          if (allItems?.length === 1) {
                            setDeletedAllSelected(true)
                          }
                        }}
                      />
                    ))}
                  {selectedIds?.length > 0 &&
                    selectedIds?.map((item) => (
                      <SelectedItem
                        key={item.id}
                        item={item}
                        isCategory={isCollections}
                        removeThis={() => removeFromSelected(item.id)}
                      />
                    ))}
                  {rule?.items?.length === 0 && selectedIds?.length === 0 && (
                    <li className="py-7 font-medium text-muted-foreground">
                      {getEmptyMessageBasedOnScope()}
                    </li>
                  )}
                  {!rule &&
                    Array.from({ length: 4 }, (_, i) => (
                      <ProductShimmer key={i} />
                    ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          <div className="flex flex-col gap-8 lg:order-1 lg:col-span-3 xl:col-span-4">
            {rule ? (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-base font-bold">
                      <CheckCircleIcon weight="fill" className="size-6" />
                      Basic Rule Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <FieldGroup>
                      <Field>
                        <FieldLabel htmlFor="name">The Rule Name</FieldLabel>
                        <Input
                          type="text"
                          name="name"
                          id="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                        />
                      </Field>
                      <FieldSet>
                        <FieldLegend variant="label">
                          What shall we negotiate on?
                        </FieldLegend>
                        <OptionCards
                          name="scope"
                          value={scope}
                          onChange={changeScope}
                          options={scopeOptions}
                          className="xl:grid-cols-3"
                        />
                      </FieldSet>
                    </FieldGroup>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3 text-base font-bold">
                      <CheckCircleIcon weight="fill" className="size-6" />
                      Objectives
                    </CardTitle>
                    <CardDescription className="ps-9">
                      What do you intend to achieve with this rule.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <FieldGroup>
                      <Field>
                        <FieldLabel htmlFor="threshold">
                          What is your Discount Threshold?
                        </FieldLabel>
                        <Input
                          type="number"
                          name="threshold"
                          id="threshold"
                          value={threshold}
                          onKeyDown={allowDecimalKeys}
                          onChange={(e) => setThreshold(e.target.value)}
                        />
                      </Field>
                      <FieldSet>
                        <FieldLegend variant="label">
                          What is your Primary Objective?
                        </FieldLegend>
                        <OptionCards
                          name="objective"
                          value={objective}
                          onChange={setObjective}
                          options={objectiveOptions}
                          className="xl:grid-cols-2"
                        />
                      </FieldSet>
                    </FieldGroup>
                  </CardContent>
                </Card>

                <EmbedSnippetCard
                  rule={rule}
                  storeSlug={storeid}
                  isShopify={isShopifyStore}
                />
              </>
            ) : (
              <>
                <SettingsShimmer options={3} />
                <SettingsShimmer options={2} />
              </>
            )}
          </div>
        </div>
      </div>

      <TagProductsSheet
        open={showSelectModal}
        rule={rule}
        handleModalClose={() => {
          setSelectedIds([])
          setShowSelectModal(false)
        }}
        sendIds={(vals) => {
          setSelectedIds(vals)
          setShowSelectModal(false)
        }}
        alreadySelectedIds={selectedIds}
        scopeHasChanged={rule?.scope.toUpperCase() !== scope.toUpperCase()}
        scope={scope}
      />
    </section>
  )
}

/** Radio cards; disabled like the old page (scope/objective are fixed). */
function OptionCards({
  name,
  value,
  onChange,
  options,
  className,
}: {
  name: string
  value: string
  onChange: (value: string) => void
  options: Array<{ value: string; label: string }>
  className?: string
}) {
  return (
    <RadioGroup
      name={name}
      value={value}
      onValueChange={(v) => onChange(v as string)}
      className={cn("grid grid-cols-1 gap-2", className)}
      disabled
    >
      {options.map((option) => {
        const id = `${name}-${option.value.toLowerCase()}`
        return (
          <FieldLabel key={option.value} htmlFor={id}>
            <Field orientation="horizontal" data-disabled>
              <RadioGroupItem value={option.value} id={id} disabled />
              <span className="text-sm">{option.label}</span>
            </Field>
          </FieldLabel>
        )
      })}
    </RadioGroup>
  )
}

function SelectedItem({
  item: { name, price, url },
  removeThis,
  isCategory,
}: {
  item: RuleItem
  removeThis: () => void
  isCategory: boolean
}) {
  const { storeid } = Route.useParams()
  const storeDetails = useStoreStore((state) => state.storeDetails)

  return (
    <li className="flex flex-col">
      <div className="flex items-stretch justify-between gap-5 py-7">
        <img
          className="size-16 shrink-0 rounded-sm object-cover"
          src={isCategory ? "/shopify.svg" : url}
          alt=""
        />
        <div className="flex flex-1 flex-col justify-between">
          <p className="text-base font-bold">{name}</p>
          {!isCategory && (
            <p className="mt-2 text-sm font-bold">
              {formatPrice(storeDetails, price, storeid)}
            </p>
          )}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Remove ${name}`}
          onClick={() => removeThis()}
        >
          <XIcon />
        </Button>
      </div>
      <Separator />
    </li>
  )
}

function ProductShimmer() {
  return (
    <li className="flex items-stretch justify-between gap-5 py-7">
      <Skeleton className="h-[70px] w-[120px] shrink-0" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-5 w-1/2" />
      </div>
      <Skeleton className="size-6" />
    </li>
  )
}

function SettingsShimmer({ options }: { options: number }) {
  return (
    <Card>
      <CardHeader>
        <Skeleton className="h-5 w-[150px]" />
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-[100px]" />
          <Skeleton className="h-[50px] w-full" />
        </div>
        <div className="flex flex-col gap-2">
          <Skeleton className="h-5 w-[150px]" />
          <div
            className={cn(
              "grid grid-cols-1 gap-2",
              options === 3 ? "xl:grid-cols-3" : "xl:grid-cols-2"
            )}
          >
            {Array.from({ length: options }, (_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
