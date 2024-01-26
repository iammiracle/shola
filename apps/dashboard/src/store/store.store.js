import { create } from "zustand";
import axios from "axios";
import { useAuthStore } from "./auth.store";

import { persist, createJSONStorage } from "zustand/middleware";

export const useStoreStore = create(
  persist(
    (set) => ({
      storeDetails: null,

      getStore: async (token) => {
        try {
          if (!useAuthStore.getState().user_data?.access_token && !token)
            return {
              success: true,
              data: [],
            };
          const res = await axios.get(`${process.env.NEXT_PUBLIC_API}stores/`, {
            headers: {
              Authorization: `Bearer ${
                useAuthStore.getState().user_data?.access_token ?? token
              }`,
            },
          });
          if (res?.data) {
            const allStores = res?.data?.data;
            const activeStore = localStorage.getItem("activeShop");
            if (activeStore) {
              // find active store by url then only remain with it on state
              const activeStoreDetails = allStores.find(
                (store) => store?.url === activeStore
              );
              // make all stores and ensure index 0 is active store
              const allStoresDetails = allStores.filter(
                (store) => store?.url !== activeStore
              );
              const allStoresDetailsWithActiveStore = [
                activeStoreDetails,
                ...allStoresDetails,
              ];
              console.log("updated to ", allStoresDetailsWithActiveStore);
              set((state) => {
                return { storeDetails: allStoresDetailsWithActiveStore };
              });
            } else {
              set((state) => {
                return { storeDetails: res?.data?.data };
              });
            }

            return {
              success: true,
              data: res?.data?.data,
            };
          }
        } catch (error) {
          console.log(error?.response?.status);
          if (error?.response?.status === 404) {
            throw new Error("Store not found");
          }
          throw new Error(error?.message ?? "Error getting store details");
        }
      },

      updateStoreName: async (store_slug, store_name) => {
        try {
          // endpoint: /api/v1/store/shopify/{store_slug}/
          // fields: name
          const res = await axios.patch(
            `${process.env.NEXT_PUBLIC_API}store/${store_slug}/update/`,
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
          );
          console.log(res?.data);
          if (res?.data) {
            return {
              success: true,
              data: res?.data,
            };
          }
        } catch (error) {
          console.error("error -> ", error);
          console.log(error?.response ?? error?.message);
          throw new Error(error?.message ?? "Error getting store details");
        }
      },

      connectShopifyStore: async (shopify_store_url) => {
        try {
          // endpoint: store/shopify/connect/
          // fields: url
          const res = await axios.post(
            `${process.env.NEXT_PUBLIC_API}store/shopify/connect/`,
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
          );
          console.log(res?.data);
          if (res?.data) {
            return {
              success: true,
              data: res?.data,
            };
          }
        } catch (error) {
          console.error("error -> ", error);
          console.log(error?.response ?? error?.message);
          throw new Error(error?.message ?? "Error getting store details");
        }
      },

      resetStore: () => {
        set((state) => {
          return { storeDetails: null };
        });
      },
      subscribeToPlan: async () => {
        try {
          // endpoint: GET /api/v1/store/shopify/{store_slug}/billing/
          const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API}store/shopify/${
              useStoreStore.getState().storeDetails[0]?.slug
            }/billing/`,
            {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token
                }`,
              },
            }
          );
          if (res?.data) {
            console.log(res?.data);
            return {
              success: true,
              data: res?.data,
            };
          }
        } catch (error) {
          console.log(error?.response?.data || error);
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },
      confirmPlan: async (charge_id) => {
        try {
          // endpoint: GET /api/v1/store/shopify/{store_slug}/charge/confirm?charge_id={charge_id}
          const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API}store/shopify/${
              useStoreStore.getState().storeDetails[0]?.slug
            }/charge/confirm?charge_id=${charge_id}`,
            {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token
                }`,
              },
            }
          );
          if (res?.data) {
            console.log(res?.data);
            return {
              success: true,
              data: res?.data,
            };
          }
        } catch (error) {
          console.log(error?.response?.data || error);
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },
    }),
    {
      name: "store",
    }
  )
);
