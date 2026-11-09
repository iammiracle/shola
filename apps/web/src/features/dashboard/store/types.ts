// Pragmatic shapes of what the api returns. Only the fields the UI reads are
// typed; everything else passes through untouched.

export type ApiError = {
  message?: string
  response?: { status?: number; data?: { detail?: string } }
}

export type Store = {
  slug: string
  name: string
  url: string
  type?: string
  active?: boolean
  money_format?: string
  [key: string]: unknown
}

export type User = {
  first_name?: string
  last_name?: string
  email?: string
  stores?: Array<Store>
  [key: string]: unknown
}

export type UserData = {
  access_token?: string
  data?: { data?: User; [key: string]: unknown }
  [key: string]: unknown
}

export type RuleItem = {
  id: string
  name: string
  price?: string | number
  url?: string
  variant_id?: string
  product_id?: string
  handle?: string
  [key: string]: unknown
}

export type Rule = {
  id: number
  slug: string
  name: string
  scope: string
  objective: string
  threshold: number | string
  active: boolean
  items: Array<RuleItem>
  [key: string]: unknown
}

export type ChatMessage = {
  role: string
  content: string
  timestamp?: string
  message?: string
}

export type BargainSession = {
  id: number
  slug: string
  truce?: unknown
  store: { name: string; slug: string }
  chats: Array<ChatMessage>
  date_created?: string
  rule?: { name?: string }
  [key: string]: unknown
}

export type ShopifyVariant = {
  id: number | string
  title?: string
  price?: string | number
  [key: string]: unknown
}

export type ShopifyProduct = {
  id: number | string
  title: string
  handle?: string
  image?: { src?: string } | null
  variants?: Array<ShopifyVariant>
  price?: string | number
  product_id?: string | number
  [key: string]: unknown
}

export type Result<T> = { success: boolean; data: T }

export const apiErrorMessage = (error: unknown) => {
  const e = error as ApiError
  return e?.response?.data?.detail ?? e?.message
}
