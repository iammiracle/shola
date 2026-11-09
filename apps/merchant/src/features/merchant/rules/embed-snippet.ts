export type EmbedSnippetOptions = {
  /** The widget script (env.widgetUrl). */
  widgetUrl: string
  /** The api origin; left out of the snippet when empty (the widget then uses its built-in default). */
  apiUrl?: string
  storeSlug: string
  ruleSlug: string
  productId: string
  /** Needed for checkout (Shopify variant) and for the widget's REST fallback. */
  variantId?: string
  productName?: string
}

/**
 * The embed snippet for one product of a rule, for the widget's generic embed
 * (`window.Bargain.init`, see apps/widget/README.md). The widget needs the
 * product: without `productId` it renders nothing. Values are JSON-encoded so
 * quotes in them can't break the script.
 */
export const getEmbedSnippet = ({
  widgetUrl,
  apiUrl,
  storeSlug,
  ruleSlug,
  productId,
  variantId,
  productName,
}: EmbedSnippetOptions) => {
  const js = (value: string) => JSON.stringify(value).replace(/</g, "\\u003c")
  const options = [
    apiUrl ? `      apiUrl: ${js(apiUrl)},` : null,
    `      storeSlug: ${js(storeSlug)},`,
    `      productId: ${js(productId)},`,
    variantId ? `      variantId: ${js(variantId)},` : null,
    variantId ? `      ruleSlug: ${js(ruleSlug)},` : null,
    `      target: "#bargain-widget",`,
  ].filter(Boolean)
  const comment = productName
    ? `<!-- Bargain: "Try Bargain" button for ${productName.replace(/-->/g, "")} -->\n`
    : ""
  return `${comment}<div id="bargain-widget"></div>
<script src="${widgetUrl.replace(/"/g, "&quot;")}" defer></script>
<script>
  window.addEventListener("DOMContentLoaded", function () {
    window.Bargain.init({
${options.join("\n")}
    });
  });
</script>`
}
