import { useMemo, useState } from "react"
import { CheckIcon, CodeIcon, CopyIcon } from "@phosphor-icons/react"

import { Button } from "@workspace/ui/components/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import notification from "@/features/merchant/components/notification"
import { CodeSnippet } from "@/features/merchant/rules/code-snippet"
import { getEmbedSnippet } from "@/features/merchant/rules/embed-snippet"
import type { Rule, RuleItem } from "@/features/merchant/store/types"
import { apiOrigin, env } from "@/lib/env"

const productKey = (item: RuleItem) =>
  `${item.product_id ?? item.id}:${item.variant_id ?? ""}`

/**
 * "Add Bargain to your site": the copy-paste embed snippet for one of the
 * rule's products (generic embed, apps/widget/README.md). Shopify stores
 * don't need it: the theme app extension adds the button by itself.
 */
export function EmbedSnippetCard({
  rule,
  storeSlug,
  isShopify,
}: {
  rule: Rule
  storeSlug: string
  isShopify: boolean
}) {
  const products = useMemo(
    () =>
      rule.scope.toUpperCase() === "PRODUCTS"
        ? (rule.items ?? []).filter((item) => item.product_id ?? item.id)
        : [],
    [rule]
  )
  const [selected, setSelected] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const product =
    products.find((item) => productKey(item) === selected) ?? products[0]

  const snippet = product && env.widgetUrl
    ? getEmbedSnippet({
        widgetUrl: env.widgetUrl,
        apiUrl: apiOrigin(),
        storeSlug,
        ruleSlug: rule.slug,
        productId: String(product.product_id ?? product.id),
        variantId: product.variant_id ? String(product.variant_id) : undefined,
        productName: product.name,
      })
    : null

  const copy = async () => {
    if (!snippet) return
    if (await copyText(snippet)) {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      notification({ status: "success", message: "Embed code copied" })
    } else {
      notification({
        status: "error",
        message: "Couldn't copy. Select the code and copy it instead.",
      })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-base font-bold">
          <CodeIcon weight="bold" className="size-6" />
          Add Bargain to your site
        </CardTitle>
        <CardDescription className="ps-9">
          {isShopify
            ? "Your Shopify store doesn't need this. The Bargain app block in your theme adds the button to product pages by itself. Use this code only on another website."
            : 'Paste this code on the product\'s page where the "Try Bargain" button should appear.'}
        </CardDescription>
        {snippet && (
          <CardAction>
            <Button type="button" variant="outline" size="sm" onClick={copy}>
              {copied ? (
                <CheckIcon data-icon="inline-start" />
              ) : (
                <CopyIcon data-icon="inline-start" />
              )}
              {copied ? "Copied" : "Copy code"}
            </Button>
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {products.length > 1 && (
          <Field>
            <FieldLabel>Product</FieldLabel>
            <Select
              value={productKey(product)}
              onValueChange={(value) => setSelected(value)}
              items={products.map((item) => ({
                value: productKey(item),
                label: item.name,
              }))}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {products.map((item) => (
                  <SelectItem key={productKey(item)} value={productKey(item)}>
                    {item.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldDescription>
              Each product page gets its own code.
            </FieldDescription>
          </Field>
        )}
        {snippet ? (
          <CodeSnippet language="markup" code={snippet} />
        ) : (
          <p className="text-sm text-muted-foreground">
            {!env.widgetUrl
              ? "Set VITE_WIDGET_URL to show the embed code."
              : rule.scope.toUpperCase() === "PRODUCTS"
                ? "Add a product to this rule to get its embed code."
                : "Embed code is available for rules on products."}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

/** Clipboard API, else the old execCommand route (embedded browsers, denied permission). */
async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement("textarea")
    area.value = text
    area.setAttribute("readonly", "")
    area.style.position = "fixed"
    area.style.opacity = "0"
    document.body.appendChild(area)
    area.select()
    try {
      return document.execCommand("copy")
    } catch {
      return false
    } finally {
      area.remove()
    }
  }
}
