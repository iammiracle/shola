import { useMemo } from "react"
import Prism from "prismjs"
import "prismjs/components/prism-markup"
import "prismjs/components/prism-javascript"

/**
 * Syntax-highlighted code block (Prism, rendered to HTML once per input).
 * Shows the widget embed snippet on the rule page (embed-snippet-card.tsx).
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
