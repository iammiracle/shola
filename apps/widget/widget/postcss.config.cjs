const tailwindcss = require("@tailwindcss/postcss");
const prefixSelector = require("postcss-prefix-selector");
const autoprefixer = require("autoprefixer");

const PREFIX = ".my-widget";

/**
 * Tailwind v4 emits its output inside cascade layers (@layer theme/base/...).
 * Layered rules lose to ANY unlayered rule of the host page, regardless of
 * specificity, which would let storefront CSS override the widget's
 * preflight/reset. Tailwind v3 emitted plain rules, so flatten the layers
 * (in their declared order, before the unlayered rules) to keep the old
 * cascade behaviour: `.my-widget ...` specificity decides, as before.
 */
const flattenLayers = () => ({
  postcssPlugin: "flatten-cascade-layers",
  OnceExit(root) {
    const order = [];
    const buckets = new Map();
    const bucket = (name) => {
      if (!buckets.has(name)) {
        buckets.set(name, []);
        order.push(name);
      }
      return buckets.get(name);
    };
    root.walkAtRules("layer", (atRule) => {
      if (!atRule.nodes) {
        // `@layer a, b;` ordering statement
        atRule.params.split(",").forEach((n) => bucket(n.trim()));
        atRule.remove();
      }
    });
    root.each((node) => {
      if (node.type === "atrule" && node.name === "layer") {
        bucket(node.params.trim()).push(...node.nodes.map((n) => n.clone()));
        node.remove();
      }
    });
    const flattened = order.flatMap((name) => buckets.get(name));
    // keep @import / @charset first, then layer contents, then unlayered rules
    let anchor = null;
    root.each((node) => {
      if (node.type === "atrule" && /^(import|charset)$/i.test(node.name)) {
        anchor = node;
      }
    });
    if (anchor) {
      anchor.after(flattened);
    } else {
      root.prepend(flattened);
    }
  },
});
flattenLayers.postcss = true;

module.exports = {
  plugins: [
    tailwindcss(),
    flattenLayers(),
    prefixSelector({
      prefix: PREFIX,
      transform(prefix, selector, prefixedSelector, filePath, rule) {
        // Tailwind v4 declares its theme variables on `:root, :host`.
        // Define them on the widget root instead so they stay scoped.
        if (selector === ":root") {
          return prefix;
        }

        if (selector.match(/^(html|body)/)) {
          return selector.replace(/^([^\s]*)/, `$1 ${prefix}`);
        }

        if (filePath && filePath.match(/node_modules/)) {
          return selector; // Do not prefix styles imported from node_modules
        }

        const annotation = rule.prev();
        if (
          annotation?.type === "comment" &&
          annotation.text.trim() === "no-prefix"
        ) {
          return selector; // Do not prefix style rules that are preceded by: /* no-prefix */
        }

        return prefixedSelector;
      },
    }),
    autoprefixer({ overrideBrowserslist: ["last 4 versions"] }),
  ],
};
