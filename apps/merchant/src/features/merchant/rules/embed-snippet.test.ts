/**
 * The rule page's embed snippet: it must be a working generic embed for the
 * widget (apps/widget/README.md), i.e. load the script and call
 * `Bargain.init` with the store, the product and its variant. The old
 * snippet called `_bargainInit('init', { ruleSlug, storeSlug, element })`
 * without a product, which renders nothing.
 *
 *   npm test   (node --test; Node strips the types)
 */
import { test } from "node:test"
import assert from "node:assert/strict"
import vm from "node:vm"

import { getEmbedSnippet } from "./embed-snippet.ts"

const base = {
  widgetUrl: "https://widget.example/bargain-widget.js",
  apiUrl: "https://api.trybargain.co",
  storeSlug: "f9cb5b906fde46",
  ruleSlug: "2664ac42bba148",
  productId: "8941757989177",
  variantId: "47526031950137",
  productName: "The Collection Snowboard: Liquid",
}

/** Run the snippet's inline script the way a browser would and return what it passed to Bargain.init. */
function initOptions(snippet: string) {
  const inline = [...snippet.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(
    (m) => m[1]
  )
  assert.equal(inline.length, 1)
  const calls: Array<unknown> = []
  const window: Record<string, unknown> = {
    Bargain: { init: (options: unknown) => calls.push(options) },
    addEventListener: (event: string, fn: () => void) => {
      assert.equal(event, "DOMContentLoaded")
      fn() // the deferred widget script has run by now
    },
  }
  vm.runInNewContext(inline[0], { window })
  assert.equal(calls.length, 1)
  return JSON.parse(JSON.stringify(calls[0])) as unknown // plain objects (the sandbox has its own Object)
}

test("generic embed: script tag, target and Bargain.init with the product", () => {
  const snippet = getEmbedSnippet(base)
  assert.match(
    snippet,
    /<script src="https:\/\/widget\.example\/bargain-widget\.js" defer><\/script>/
  )
  assert.match(snippet, /<div id="bargain-widget"><\/div>/)
  assert.deepEqual(initOptions(snippet), {
    apiUrl: "https://api.trybargain.co",
    storeSlug: "f9cb5b906fde46",
    productId: "8941757989177",
    variantId: "47526031950137",
    ruleSlug: "2664ac42bba148",
    target: "#bargain-widget",
  })
  assert.doesNotMatch(snippet, /_bargainInit/)
})

test("no apiUrl or variant: the widget's defaults apply and ruleSlug stays for REST fallback", () => {
  const snippet = getEmbedSnippet({
    ...base,
    apiUrl: "",
    variantId: undefined,
  })
  assert.deepEqual(initOptions(snippet), {
    storeSlug: "f9cb5b906fde46",
    productId: "8941757989177",
    ruleSlug: "2664ac42bba148",
    target: "#bargain-widget",
  })
})

test("values can't break out of the script", () => {
  const snippet = getEmbedSnippet({
    ...base,
    productId: '1"});alert(1);//</script><script>',
    productName: "Board --> <b>",
  })
  assert.equal(snippet.match(/<\/script>/g)?.length, 2)
  assert.equal(
    (initOptions(snippet) as { productId: string }).productId,
    '1"});alert(1);//</script><script>'
  )
  assert.ok(
    snippet.startsWith('<!-- Bargain: "Try Bargain" button for Board  <b> -->')
  )
})
