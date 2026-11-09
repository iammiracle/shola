import { useEffect, useState } from "react"

export type Direction = "ltr" | "rtl"

/**
 * The `dir` of <html>, kept in sync when it changes at runtime (e.g. a
 * language switch sets `document.documentElement.dir`). `initial` is used for
 * SSR and the first client render.
 */
export function useDocumentDirection(initial: Direction): Direction {
  const [direction, setDirection] = useState<Direction>(initial)

  useEffect(() => {
    const html = document.documentElement
    const read = () => setDirection(html.dir === "rtl" ? "rtl" : "ltr")
    read()
    const observer = new MutationObserver(read)
    observer.observe(html, { attributes: true, attributeFilter: ["dir"] })
    return () => observer.disconnect()
  }, [])

  return direction
}
