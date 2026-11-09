import { useMemo } from "react"
import Prism from "prismjs"
import "prismjs/components/prism-markup"
import "prismjs/components/prism-javascript"

/**
 * Syntax-highlighted code block (Prism, rendered to HTML once per input).
 * Kept from the old rule page, which imported it for the widget embed snippet.
 */
export function CodeSnippet({
  language,
  code,
}: {
  language: "markup" | "javascript"
  code: string
}) {
  const html = useMemo(
    () => Prism.highlight(code, Prism.languages[language], language),
    [code, language]
  )

  return (
    <pre className="code-snippet overflow-x-auto border bg-muted p-4 text-xs leading-relaxed">
      <code
        className={`language-${language}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </pre>
  )
}

/** The embed snippet for a rule (old page's getCopyText). */
export const getEmbedSnippet = (slug: string, storeid: string) => {
  return `<div id="bargain-widget">
        <script>
            (function (w, d, s, o, f, js, fjs) {
                w[o] = w[o] || function () { (w[o].q = w[o].q || []).push(arguments) };
                js = d.createElement(s), fjs = d.getElementsByTagName(s)[0];
                js.id = o; js.src = f; js.async = 1; fjs.parentNode.insertBefore(js, fjs);
            }(window, document, 'script', '_bargainInit', 'https://bargain-widget-d6a7fad478ab.herokuapp.com/bargain-widget.js'));
            _bargainInit('init', { ruleSlug: "${slug}", storeSlug: "${storeid}", element: document.getElementById('bargain-widget') });
        </script>
    </div>`
}
