/**
 * Prices on the rule pages use the store's Shopify money_format. The old
 * formatter split the format on spaces, so "${{amount}}" came out as
 * "600undefined" and the {{amount…}} variants were ignored.
 *
 *   npm test   (node --test; Node strips the types)
 */
import { test } from "node:test"
import assert from "node:assert/strict"

import { formatMoney, formatPrice } from "./format-price.ts"

test("formats without a space no longer print 'undefined'", () => {
  assert.equal(formatMoney("${{amount}}", 600), "$600.00")
  assert.equal(formatMoney("₦{{amount}}", "45000"), "₦45,000.00")
  assert.equal(formatMoney("{{amount}}€", 12.5), "12.50€")
})

test("currency before or after the amount is kept as written", () => {
  assert.equal(formatMoney("{{amount_no_decimals}} kr", 600), "600 kr")
  assert.equal(formatMoney("kr {{amount_no_decimals}}", 600), "kr 600")
  assert.equal(formatMoney("${{amount}} USD", 1134.65), "$1,134.65 USD")
})

test("every Shopify amount placeholder", () => {
  const value = 1134.65
  assert.equal(formatMoney("{{amount}}", value), "1,134.65")
  assert.equal(formatMoney("{{amount_no_decimals}}", value), "1,135")
  assert.equal(
    formatMoney("{{amount_with_comma_separator}}", value),
    "1.134,65"
  )
  assert.equal(
    formatMoney("{{amount_no_decimals_with_comma_separator}}", value),
    "1.135"
  )
  assert.equal(
    formatMoney("{{amount_with_apostrophe_separator}}", value),
    "1'134.65"
  )
  assert.equal(
    formatMoney("{{amount_no_decimals_with_space_separator}}", value),
    "1 135"
  )
  assert.equal(
    formatMoney("{{amount_with_space_separator}}", value),
    "1 134,65"
  )
  assert.equal(
    formatMoney("{{amount_with_period_and_space_separator}}", value),
    "1 134.65"
  )
  assert.equal(formatMoney("{{ amount }}", value), "1,134.65")
})

test("HTML and entities in the money format are stripped", () => {
  assert.equal(
    formatMoney(
      "<span class=money>€{{amount_with_comma_separator}}</span>",
      9.9
    ),
    "€9,90"
  )
  assert.equal(formatMoney("&#36;{{amount}}", 5), "$5.00")
  assert.equal(formatMoney("{{amount}}&nbsp;kr", 5), "5.00 kr")
})

test("missing format, missing or odd prices", () => {
  assert.equal(formatMoney(undefined, 1234.5), "1,234.50")
  assert.equal(formatMoney("", "99"), "99.00")
  assert.equal(formatMoney("${{amount}}", undefined), "")
  assert.equal(formatMoney("${{amount}}", ""), "")
  assert.equal(formatMoney("${{amount}}", "1,250.00"), "$1,250.00")
  assert.equal(formatMoney("${{amount}}", "n/a"), "n/a")
  assert.equal(formatMoney("${{amount}}", -3), "$-3.00")
})

test("formatPrice uses the store being viewed, not the first store", () => {
  const stores = [
    { slug: "first", money_format: "${{amount}}" },
    { slug: "second", money_format: "{{amount_no_decimals}} kr" },
  ] as Parameters<typeof formatPrice>[0]
  assert.equal(formatPrice(stores, 600, "second"), "600 kr")
  assert.equal(formatPrice(stores, 600, "first"), "$600.00")
  assert.equal(formatPrice(stores, 600, "unknown"), "$600.00")
  assert.equal(formatPrice(stores, 600), "$600.00")
  assert.equal(formatPrice(null, 600), "600.00")
})
