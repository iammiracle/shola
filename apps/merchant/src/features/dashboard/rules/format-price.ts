import type { Store } from "@/features/dashboard/store/types"

/**
 * Same (quirky) logic as the old formatPrice: with the store's money_format
 * ("{{amount_no_decimals}} kr" / "kr {{amount_no_decimals}}"), the currency is
 * the second space-separated part, appended after the amount.
 */
export function formatPrice(
  storeDetails: Array<Store> | null,
  price: string | number | undefined
) {
  const moneyFormat = storeDetails?.[0]?.money_format ?? ""
  const amount = price
  let currency: string | undefined = ""
  let isMoneyFirst = false

  const formatItems = moneyFormat.split("")
  if ((formatItems[0]?.length ?? 0) > (formatItems[1]?.length ?? 0)) {
    isMoneyFirst = true
  }

  if (isMoneyFirst) {
    currency = moneyFormat.split(" ")[0]
  } else {
    currency = moneyFormat.split(" ")[1]
  }

  return isMoneyFirst ? `${currency}${amount}` : `${amount}${currency}`
}
