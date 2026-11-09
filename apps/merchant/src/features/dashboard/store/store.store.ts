import { create } from "zustand"
import type { StoreApi, UseBoundStore } from "zustand"
import { persist } from "zustand/middleware"
import axios from "axios"
import { useAuthStore } from "./auth.store"
import { apiErrorMessage } from "./types"
import type { ApiError, Store } from "./types"
import { env } from "@/lib/env"

type StoreState = {
  storeDetails: Array<Store> | null
  getStore: (
    token?: string
  ) => Promise<{ success: boolean; data: Array<Store> } | undefined>
  updateStoreName: (
    store_slug: string,
    store_name: string
  ) => Promise<{ success: boolean; data: unknown } | undefined>
  connectShopifyStore: (
    shopify_store_url: string
  ) => Promise<{ success: boolean; data: unknown } | undefined>
  resetStore: () => void
  subscribeToPlan: (
    store_slug: string
  ) => Promise<{ success: boolean; data: { billing_url?: string } } | undefined>
  confirmPlan: (
    charge_id: string
  ) => Promise<{ success: boolean; data: unknown } | undefined>
  setStore: (store: Array<Store> | null | undefined) => void
}

export const useStoreStore: UseBoundStore<StoreApi<StoreState>> =
  create<StoreState>()(
    persist(
      (set) => ({
        storeDetails: null,

        getStore: async (token) => {
          try {
            if (!useAuthStore.getState().user_data?.access_token && !token)
              return {
                success: true,
                data: [],
              }
            const res = await axios.get(`${env.apiUrl}stores/`, {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token ?? token
                }`,
              },
            })
            if (res?.status === 402) {
              localStorage.clear()
              window.location.href = "/dashboard"
              throw new Error(
                "Store is currently not active. Please view the app on Shopify"
              )
            }
            if (res?.data) {
              const allStores: Array<Store> = res?.data?.data
              const activeStore = localStorage.getItem("activeShop")
              if (activeStore) {
                // find active store by url then only remain with it on state
                const activeStoreDetails = allStores.find(
                  (store) => store?.url === activeStore
                ) as Store
                // make all stores and ensure index 0 is active store
                const allStoresDetails = allStores.filter(
                  (store) => store?.url !== activeStore
                )
                const allStoresDetailsWithActiveStore = [
                  activeStoreDetails,
                  ...allStoresDetails,
                ]
                set(() => {
                  return { storeDetails: allStoresDetailsWithActiveStore }
                })
              } else {
                set(() => {
                  return { storeDetails: res?.data?.data }
                })
              }

              return {
                success: true,
                data: res?.data?.data,
              }
            }
          } catch (error) {
            if ((error as ApiError)?.response?.status === 404) {
              throw new Error("Store not found")
            }
            throw new Error(
              (error as ApiError)?.message ?? "Error getting store details"
            )
          }
        },

        updateStoreName: async (store_slug, store_name) => {
          try {
            // endpoint: /api/v1/store/shopify/{store_slug}/
            // fields: name
            const res = await axios.patch(
              `${env.apiUrl}store/${store_slug}/update/`,
              {
                name: store_name,
              },
              {
                headers: {
                  Authorization: `Bearer ${
                    useAuthStore.getState().user_data?.access_token
                  }`,
                },
              }
            )
            if (res?.data) {
              return {
                success: true,
                data: res?.data,
              }
            }
          } catch (error) {
            throw new Error(
              (error as ApiError)?.message ?? "Error getting store details"
            )
          }
        },

        connectShopifyStore: async (shopify_store_url) => {
          try {
            // endpoint: store/shopify/connect/
            // fields: url
            const res = await axios.post(
              `${env.apiUrl}store/shopify/connect/`,
              {
                url: shopify_store_url,
              },
              {
                headers: {
                  Authorization: `Bearer ${
                    useAuthStore.getState().user_data?.access_token
                  }`,
                },
              }
            )
            if (res?.data) {
              return {
                success: true,
                data: res?.data,
              }
            }
          } catch (error) {
            throw new Error(
              (error as ApiError)?.message ?? "Error getting store details"
            )
          }
        },

        resetStore: () => {
          set(() => {
            return { storeDetails: null }
          })
        },
        subscribeToPlan: async (store_slug) => {
          try {
            // endpoint: GET /api/v1/store/shopify/{store_slug}/billing/
            const res = await axios.get(
              `${env.apiUrl}store/shopify/${store_slug}/billing/`,
              {
                headers: {
                  Authorization: `Bearer ${
                    useAuthStore.getState().user_data?.access_token
                  }`,
                },
              }
            )
            if (res?.data) {
              return {
                success: true,
                data: res?.data,
              }
            }
          } catch (error) {
            throw new Error(apiErrorMessage(error))
          }
        },
        confirmPlan: async (charge_id) => {
          try {
            // endpoint: GET /api/v1/store/shopify/{store_slug}/charge/confirm?charge_id={charge_id}
            const res = await axios.get(
              `${env.apiUrl}store/shopify/${
                (useStoreStore.getState().storeDetails as Array<Store>)[0]?.slug
              }/charge/confirm?charge_id=${charge_id}`,
              {
                headers: {
                  Authorization: `Bearer ${
                    useAuthStore.getState().user_data?.access_token
                  }`,
                },
              }
            )
            if (res?.data) {
              return {
                success: true,
                data: res?.data,
              }
            }
          } catch (error) {
            throw new Error(apiErrorMessage(error))
          }
        },
        setStore: (store) => {
          set(() => {
            return { storeDetails: store ?? null }
          })
        },
      }),
      {
        name: "store",
      }
    )
  )
