/** `validateSearch` for pages that read an optional `?token=`. */
export function tokenSearch(search: Record<string, unknown>): {
  token?: string
} {
  return typeof search.token === "string" && search.token
    ? { token: search.token }
    : {}
}
