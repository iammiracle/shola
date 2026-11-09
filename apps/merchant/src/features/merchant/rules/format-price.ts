import type { Store } from "@/features/merchant/store/types"

/**
 * Formats a price with a Shopify store's `money_format`, e.g. "${{amount}}",
 * "{{amount_no_decimals}} kr", "₦{{amount}}" or
 * "<span class=money>€{{amount_with_comma_separator}}</span>".
 *
 * The `{{ … }}` placeholder is replaced by the amount, formatted the way Shopify
 * defines each variant; everything around it (currency symbol, code, spaces) is
 * kept as written. HTML tags and common entities are stripped. Without a money
 * format the plain amount is returned ("1,134.65").
 */
const PLACEHOLDER = /\{\{\s*(\w+)\s*\}\}/

type AmountStyle = { decimals: number; thousands: string; decimal: string }

// https://shopify.dev/docs/api/liquid/filters/money (money_format placeholders)
const DEFAULT_STYLE: AmountStyle = { decimals: 2, thousands: ",", decimal: "." }
const AMOUNT_STYLES: Record<string, AmountStyle> = {
  amount: DEFAULT_STYLE, // 1,134.65
  amount_no_decimals: { decimals: 0, thousands: ",", decimal: "." }, // 1,135
  amount_with_comma_separator: { decimals: 2, thousands: ".", decimal: "," }, // 1.134,65
  amount_no_decimals_with_comma_separator: {
    decimals: 0,
    thousands: ".",
    decimal: ",",
  }, // 1.135
  amount_with_apostrophe_separator: {
    decimals: 2,
    thousands: "'",
    decimal: ".",
  }, // 1'134.65
  amount_no_decimals_with_space_separator: {
    decimals: 0,
    thousands: " ",
    decimal: ",",
  }, // 1 135
  amount_with_space_separator: { decimals: 2, thousands: " ", decimal: "," }, // 1 134,65
  amount_with_period_and_space_separator: {
    decimals: 2,
    thousands: " ",
    decimal: ".",
  }, // 1 134.65
}

function formatAmount(
  value: number,
  { decimals, thousands, decimal }: AmountStyle
) {
  const [int = "0", frac] = Math.abs(value).toFixed(decimals).split(".")
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, thousands)
  return `${value < 0 ? "-" : ""}${grouped}${frac ? decimal + frac : ""}`
}

function cleanFormat(moneyFormat: string) {
  return moneyFormat
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCharCode(Number(code))
    )
    .trim()
}

export function formatMoney(
  moneyFormat: string | null | undefined,
  price: string | number | null | undefined
): string {
  if (price === undefined || price === null || price === "") return ""
  const value =
    typeof price === "number" ? price : Number(String(price).replace(/,/g, ""))
  if (!Number.isFinite(value)) return String(price)

  const format = cleanFormat(moneyFormat ?? "")
  const match = format.match(PLACEHOLDER)
  const style = (match && AMOUNT_STYLES[match[1]]) || DEFAULT_STYLE
  const amount = formatAmount(value, style)
  return match ? format.replace(PLACEHOLDER, amount) : amount
}

/**
 * Formats a price for the store being viewed (`storeSlug`), falling back to the
 * first store when the slug isn't given or not found.
 */
export function formatPrice(
  storeDetails: Array<Store> | null | undefined,
  price: string | number | null | undefined,
  storeSlug?: string
): string {
  const store =
    (storeSlug
      ? storeDetails?.find((s) => s?.slug === storeSlug)
      : undefined) ?? storeDetails?.[0]
  return formatMoney(store?.money_format, price)
}
