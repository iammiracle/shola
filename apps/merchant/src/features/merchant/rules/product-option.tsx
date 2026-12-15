import { useState } from "react"
import { useParams } from "@tanstack/react-router"
import { CaretDownIcon } from "@phosphor-icons/react"

import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { formatPrice } from "@/features/merchant/rules/format-price"
import { useStoreStore } from "@/features/merchant/store/store.store"
import type { RuleItem, ShopifyProduct } from "@/features/merchant/store/types"
import { cn } from "@/lib/utils"

/** One selectable product / variant / collection in the picker (was oneProduct.jsx). */
export function ProductOption({
  product,
  addToList,
  removeFromList,
  existsInList,
  isVariant,
  selectedIds,
  isCategory,
}: {
  product: ShopifyProduct
  addToList: (item: RuleItem) => void
  removeFromList: (id: string) => void
  existsInList: boolean
  isVariant?: boolean
  selectedIds: Array<RuleItem>
  isCategory?: boolean
}) {
  const [showVariants, setShowVariants] = useState(false)
  const storeDetails = useStoreStore((state) => state.storeDetails)
  const { storeid } = useParams({ strict: false })
  const variants = product?.variants ?? []
  const hasManyVariants = variants.length > 1
  const inputId = `product-${product?.id}`

  const toggle = () => {
    if (existsInList) {
      if (!isCategory) {
        removeFromList(String(variants[0]?.id ?? product?.id))
      } else {
        removeFromList(String(product?.id))
      }
      return
    }
    if (!isCategory) {
      if (product?.variants) {
        addToList({
          ...variants[0],
          name: product?.title,
          url: product?.image?.src,
          id: String(variants[0]?.id),
          handle: product?.handle,
          product_id: String(product?.id),
          variant_id: String(variants[0]?.id),
        })
      } else {
        addToList({
          ...product,
          name: product?.title,
          url: product?.image?.src,
          id: String(product?.id),
          handle: product?.handle,
          product_id: product?.product_id?.toString(),
          variant_id: String(product?.id),
        })
      }
    } else {
      addToList({
        name: product?.title,
        url: "",
        id: String(product?.id),
        price: 0,
        handle: product?.handle,
      })
    }
  }

  return (
    <li
      className={cn(
        "flex w-full flex-col border p-2",
        isVariant ? "py-3" : "py-7"
      )}
    >
      <div className="flex w-full items-stretch justify-between gap-5">
        <img
          className="size-16 shrink-0 rounded-sm object-cover"
          src={isCategory ? "/icon-b.png" : product?.image?.src || "/icon-b.png"}
          alt=""
        />

        <div className="flex flex-1 flex-col justify-between">
          <label htmlFor={inputId} className="text-sm font-bold">
            {product?.title?.length > 50
              ? product?.title?.slice(0, 50) + "..."
              : product?.title}
          </label>
          <div className="mt-2 w-full">
            {variants.length === 1 && (
              <p className="text-sm font-bold">
                {formatPrice(storeDetails, variants[0]?.price, storeid)}
              </p>
            )}
            {isVariant && (
              <p className="text-sm font-bold">
                {formatPrice(storeDetails, product?.price, storeid)}
              </p>
            )}
            {hasManyVariants && (
              <Button
                variant="link"
                size="sm"
                className="px-0"
                aria-expanded={showVariants}
                onClick={() => setShowVariants(!showVariants)}
              >
                <CaretDownIcon
                  data-icon="inline-start"
                  className={cn(showVariants && "rotate-180")}
                />
                Variants
              </Button>
            )}
          </div>
        </div>

        {!hasManyVariants && (
          <div className="ms-auto">
            <Checkbox
              id={inputId}
              name={inputId}
              checked={existsInList}
              onCheckedChange={toggle}
            />
          </div>
        )}
      </div>

      {hasManyVariants && showVariants && (
        <ul className="mt-4 flex flex-col gap-2">
          {variants.map((variant) => (
            <ProductOption
              key={variant?.id}
              product={{
                title: variant?.title ?? "",
                image: product?.image,
                price: variant?.price,
                id: String(variant?.id),
                handle: product?.handle,
                product_id: String(product?.id),
              }}
              isVariant
              addToList={() => {
                addToList({
                  ...variant,
                  name: variant?.title ?? "",
                  url: product?.image?.src,
                  id: String(variant?.id),
                  handle: product?.handle,
                  product_id: String(product?.id),
                  variant_id: String(variant?.id),
                })
              }}
              removeFromList={() => {
                removeFromList(String(variant?.id))
              }}
              existsInList={
                selectedIds.filter((x) => String(x?.id) === String(variant?.id))
                  .length > 0
              }
              selectedIds={selectedIds}
            />
          ))}
        </ul>
      )}
    </li>
  )
}
