import { create } from "zustand";
import axios from "axios";
import { useAuthStore } from "./auth.store";

import { persist, createJSONStorage } from "zustand/middleware";

export const useStoreStore = create(
  persist(
    (set) => ({
      storeDetails: null,

      getStore: async () => {
        try {
          const res = await axios.get(`${process.env.NEXT_PUBLIC_API}stores/`, {
            headers: {
              Authorization: `Bearer ${
                useAuthStore.getState().user_data?.access_token
              }`,
            },
          });
          if (res?.data) {
            console.log(res?.data);
            set((state) => {
              return { storeDetails: res?.data?.data };
            });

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
          throw new Error("Error getting store details");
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
          if (res?.data) {
            return {
              success: true,
              data: res?.data,
            };
          }
        } catch (error) {
          console.log(error?.response ?? error?.message);
          throw new Error("Error getting store details");
        }
      },

      resetStore: () => {
        set((state) => {
          return { storeDetails: null };
        });
      },
    }),
    {
      name: "store",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
