import { create } from "zustand"
import type { StoreApi, UseBoundStore } from "zustand"
import axios from "axios"
import { useAuthStore } from "./auth.store"
import { useStoreStore } from "./store.store"
import { apiErrorMessage } from "./types"
import type {
  ApiError,
  BargainSession,
  Rule,
  RuleItem,
  ShopifyProduct,
  Store,
} from "./types"
import { env } from "@/lib/env"

// Same as the old `useStoreStore.getState().storeDetails[0]?.slug`: throws
// (and so lands in the catch below) when no store is loaded yet.
const activeStoreSlug = () =>
  (useStoreStore.getState().storeDetails as Array<Store>)[0]?.slug

const authHeaders = () => ({
  headers: {
    Authorization: `Bearer ${useAuthStore.getState().user_data?.access_token}`,
  },
})

const storeInactive = () => {
  localStorage.clear()
  window.location.href = "/dashboard"
  throw new Error(
    "Store is currently not active. Please view the app on Shopify"
  )
}

const storeInactiveDelayed = () => {
  localStorage.clear()
  setTimeout(() => {
    window.location.href = "/dashboard"
  }, 1000)
  throw new Error(
    "Store is currently not active. Please view the app on Shopify"
  )
}

type RulesState = {
  storeRules: Array<Rule>
  storeCollections: Array<ShopifyProduct>
  storeProducts: Array<ShopifyProduct>
  getRules: () => Promise<{ success: boolean; data: Array<Rule> } | undefined>
  createRule: (
    rule: Partial<Rule>
  ) => Promise<{ success: boolean; data: Rule } | undefined>
  getRuleById: (
    rule_id: string
  ) => Promise<{ success: boolean; data: Rule } | undefined>
  updateRule: (
    rule_id: string,
    rule: Partial<Omit<Rule, "items">> & { items?: Array<RuleItem> }
  ) => Promise<{ success: boolean; data: Rule } | undefined>
  deleteRule: (
    rule_id: string
  ) => Promise<{ success: boolean; data: unknown } | undefined>
  resetRules: () => void
  getStoreSessions: (
    store_slug?: string
  ) => Promise<{ success: boolean; data: Array<BargainSession> }>
  searchProducts: () => Promise<{
    success: boolean
    data: Array<ShopifyProduct>
  }>
  searchCollections: () => Promise<{
    success: boolean
    data: Array<ShopifyProduct>
  }>
  resetProductsAndCollections: () => void
}

export const useRulesStore: UseBoundStore<StoreApi<RulesState>> =
  create<RulesState>()((set) => ({
    storeRules: [],
    storeCollections: [],
    storeProducts: [],

    getRules: async () => {
      try {
        const res = await axios.get(
          `${env.apiUrl}bargain/${activeStoreSlug()}/rules/`,
          authHeaders()
        )
        if (res?.status === 402) {
          storeInactive()
        }
        if (res?.data) {
          const sortedByDate = (res?.data?.data as Array<Rule>).sort((a, b) => {
            return b.id - a.id
          })
          set(() => {
            return { storeRules: sortedByDate }
          })

          return {
            success: true,
            data: res?.data?.data,
          }
        }
      } catch (error) {
        if ((error as ApiError)?.response?.status === 402) {
          storeInactiveDelayed()
        }
        throw new Error("Error getting store rules")
      }
    },

    createRule: async (rule) => {
      try {
        const res = await axios.post(
          `${env.apiUrl}bargain/${activeStoreSlug()}/rule/create/`,
          rule,
          authHeaders()
        )
        if (res?.status === 402) {
          storeInactive()
        }
        if (res?.data) {
          return {
            success: true,
            data: res?.data?.data,
          }
        }
      } catch {
        throw new Error("Error creating store rule")
      }
    },

    getRuleById: async (rule_id) => {
      try {
        const res = await axios.get(
          `${env.apiUrl}bargain/${activeStoreSlug()}/rule/${rule_id}/`,
          authHeaders()
        )
        if (res?.status === 402) {
          storeInactive()
        }
        if (res?.data) {
          const rule: Rule = res?.data?.data
          // in array rule.items, for every item, add new property "id", value to come from property "variant_id"
          rule.items = rule.items.map((item) => {
            return { ...item, id: item.variant_id as string }
          })

          return {
            success: true,
            data: rule,
          }
        }
      } catch {
        throw new Error("Error getting store rule")
      }
    },
    updateRule: async (rule_id, rule) => {
      try {
        // endpoint: /api/v1/bargain/{store_slug}/rule/{rule_slug}/update/
        const res = await axios.patch(
          `${env.apiUrl}bargain/${activeStoreSlug()}/rule/${rule_id}/update/`,
          rule,
          authHeaders()
        )
        if (res?.status === 402) {
          storeInactive()
        }
        if (res?.data) {
          return {
            success: true,
            data: res?.data?.data,
          }
        }
      } catch (error) {
        throw new Error(apiErrorMessage(error))
      }
    },
    deleteRule: async (rule_id) => {
      try {
        // endpoint: /api/v1/bargain/{store_slug}/rule/{rule_slug}/delete/
        const res = await axios.delete(
          `${env.apiUrl}bargain/${activeStoreSlug()}/rule/${rule_id}/delete/`,
          authHeaders()
        )
        if (res?.status === 402) {
          storeInactive()
        }
        if (res?.data) {
          return {
            success: true,
            data: res?.data?.data,
          }
        }
      } catch (error) {
        throw new Error(apiErrorMessage(error))
      }
    },
    resetRules: () => {
      set(() => {
        return { storeRules: [] }
      })
    },
    getStoreSessions: async () => {
      try {
        // endpoint: /api/v1/bargain/{store_slug}/sessions/
        const res = await axios.get(
          `${env.apiUrl}bargain/${activeStoreSlug()}/sessions/`,
          authHeaders()
        )
        if (res?.status === 402) {
          storeInactive()
        }
        return {
          success: true,
          data: res?.data?.data,
        }
      } catch (error) {
        // check if 402
        if ((error as ApiError)?.response?.status === 402) {
          storeInactiveDelayed()
        }
        throw new Error(apiErrorMessage(error))
      }
    },
    searchProducts: async () => {
      // check if store products is empty
      if (useRulesStore.getState().storeProducts.length > 0) {
        return {
          success: true,
          data: useRulesStore.getState().storeProducts,
        }
      }
      try {
        // endpoint: /api/v1/store/shopify/store_slug/products?product_title=""
        const res = await axios.get(
          `${env.apiUrl}store/shopify/${activeStoreSlug()}/products/`,
          authHeaders()
        )
        // save to store
        set(() => {
          return { storeProducts: res?.data?.data }
        })
        return {
          success: true,
          data: res?.data?.data,
        }
      } catch (error) {
        throw new Error(apiErrorMessage(error))
      }
    },
    searchCollections: async () => {
      // check if store collections is empty
      if (useRulesStore.getState().storeCollections.length > 0) {
        return {
          success: true,
          data: useRulesStore.getState().storeCollections,
        }
      }
      try {
        // endpoint: /api/v1/store/shopify/e53def0892bc40/collections?collection_title=""
        const res = await axios.get(
          `${env.apiUrl}store/shopify/${activeStoreSlug()}/collections`,
          authHeaders()
        )
        // save to store
        set(() => {
          return { storeCollections: res?.data?.data }
        })
        return {
          success: true,
          data: res?.data?.data,
        }
      } catch (error) {
        throw new Error(apiErrorMessage(error))
      }
    },
    resetProductsAndCollections: () => {
      set(() => {
        return { storeProducts: [], storeCollections: [] }
      })
    },
  }))
