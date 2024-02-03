import { create } from "zustand";
import axios from "axios";
import { useAuthStore } from "./auth.store";

import { persist } from "zustand/middleware";
import { useStoreStore } from "./store.store";

export const useRulesStore = create(
  persist(
    (set) => ({
      storeRules: [],
      storeCollections: [],
      storeProducts: [],

      getRules: async () => {
        try {
          const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API}bargain/${
              useStoreStore.getState().storeDetails[0]?.slug
            }/rules/`,
            {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token
                }`,
              },
            }
          );
          console.log(res?.status, "get rules");
          if (res?.status === 402) {
            localStorage.clear();
            window.location.href = "/";
            throw new Error(
              "Store is currently not active. Please view the app on Shopify"
            );
          }
          if (res?.data) {
            const sortedByDate = res?.data?.data.sort((a, b) => {
              return b.id - a.id;
            });
            set((state) => {
              return { storeRules: sortedByDate };
            });

            return {
              success: true,
              data: res?.data?.data,
            };
          }
        } catch (error) {
          if (error?.response?.status === 402) {
            localStorage.clear();
            setTimeout(() => {
              window.location.href = "/";
            }, 1000);
            throw new Error(
              "Store is currently not active. Please view the app on Shopify"
            );
          }
          throw new Error("Error getting store rules");
        }
      },

      createRule: async (rule) => {
        try {
          const res = await axios.post(
            `${process.env.NEXT_PUBLIC_API}bargain/${
              useStoreStore.getState().storeDetails[0]?.slug
            }/rule/create/`,
            rule,
            {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token
                }`,
              },
            }
          );
          if (res?.status === 402) {
            localStorage.clear();
            window.location.href = "/";
            throw new Error(
              "Store is currently not active. Please view the app on Shopify"
            );
          }
          if (res?.data) {
            // set((state) => {
            //   return { storeRules: [...state.storeRules, res?.data?.data] };
            // });

            return {
              success: true,
              data: res?.data?.data,
            };
          }
        } catch (error) {
          throw new Error("Error creating store rule");
        }
      },

      getRuleById: async (rule_id) => {
        try {
          const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API}bargain/${
              useStoreStore.getState().storeDetails[0]?.slug
            }/rule/${rule_id}/`,
            {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token
                }`,
              },
            }
          );
          if (res?.status === 402) {
            localStorage.clear();
            window.location.href = "/";
            throw new Error(
              "Store is currently not active. Please view the app on Shopify"
            );
          }
          if (res?.data) {
            const rule = res?.data?.data;
            // in array rule.items, for every item, add new property "id", value to come from property "variant_id"
            rule.items = rule.items.map((item) => {
              return { ...item, id: item.variant_id };
            });
            // set((state) => {
            //   return { storeRules: [...state.storeRules, res?.data?.data] };
            // });

            return {
              success: true,
              data: rule,
            };
          }
        } catch (error) {
          throw new Error("Error getting store rule");
        }
      },
      updateRule: async (rule_id, rule) => {
        try {
          // endpoint: /api/v1/bargain/{store_slug}/rule/{rule_slug}/update/
          const res = await axios.patch(
            `${process.env.NEXT_PUBLIC_API}bargain/${
              useStoreStore.getState().storeDetails[0]?.slug
            }/rule/${rule_id}/update/`,
            rule,
            {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token
                }`,
              },
            }
          );
          if (res?.status === 402) {
            localStorage.clear();
            window.location.href = "/";
            throw new Error(
              "Store is currently not active. Please view the app on Shopify"
            );
          }
          if (res?.data) {
            // set((state) => {
            //   return { storeRules: [...state.storeRules, res?.data?.data] };
            // });

            return {
              success: true,
              data: res?.data?.data,
            };
          }
        } catch (error) {
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },
      deleteRule: async (rule_id) => {
        try {
          // endpoint: /api/v1/bargain/{store_slug}/rule/{rule_slug}/delete/
          const res = await axios.delete(
            `${process.env.NEXT_PUBLIC_API}bargain/${
              useStoreStore.getState().storeDetails[0]?.slug
            }/rule/${rule_id}/delete/`,
            {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token
                }`,
              },
            }
          );
          if (res?.status === 402) {
            localStorage.clear();
            window.location.href = "/";
            throw new Error(
              "Store is currently not active. Please view the app on Shopify"
            );
          }
          if (res?.data) {
            return {
              success: true,
              data: res?.data?.data,
            };
          }
        } catch (error) {
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },
      resetRules: () => {
        set((state) => {
          return { storeRules: [] };
        });
      },
      getStoreSessions: async () => {
        try {
          // endpoint: /api/v1/bargain/{store_slug}/sessions/
          const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API}bargain/${
              useStoreStore.getState().storeDetails[0]?.slug
            }/sessions/`,
            {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token
                }`,
              },
            }
          );
          console.log(res?.status, "get sessions");
          if (res?.status === 402) {
            localStorage.clear();
            window.location.href = "/";
            console.log("going to home");
            throw new Error(
              "Store is currently not active. Please view the app on Shopify"
            );
          }
          return {
            success: true,
            data: res?.data?.data,
          };
        } catch (error) {
          // check if 402
          if (error?.response?.status === 402) {
            localStorage.clear();
            setTimeout(() => {
              window.location.href = "/";
            }, 1000);
            throw new Error(
              "Store is currently not active. Please view the app on Shopify"
            );
          }
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },
      searchProducts: async () => {
        // check if store products is empty
        if (useRulesStore.getState().storeProducts.length > 0) {
          return {
            success: true,
            data: useRulesStore.getState().storeProducts,
          };
        }
        try {
          // endpoint: /api/v1/store/shopify/store_slug/products?product_title=""
          const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API}store/shopify/${
              useStoreStore.getState().storeDetails[0]?.slug
            }/products/`,
            {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token
                }`,
              },
            }
          );
          // save to store
          set((state) => {
            return { storeProducts: res?.data?.data };
          });
          return {
            success: true,
            data: res?.data?.data,
          };
        } catch (error) {
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },
      searchCollections: async () => {
        // check if store collections is empty
        if (useRulesStore.getState().storeCollections.length > 0) {
          return {
            success: true,
            data: useRulesStore.getState().storeCollections,
          };
        }
        try {
          // endpoint: /api/v1/store/shopify/e53def0892bc40/collections?collection_title=""
          const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API}store/shopify/${
              useStoreStore.getState().storeDetails[0]?.slug
            }/collections`,
            {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token
                }`,
              },
            }
          );
          // save to store
          set((state) => {
            return { storeCollections: res?.data?.data };
          });
          return {
            success: true,
            data: res?.data?.data,
          };
        } catch (error) {
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },
      resetProductsAndCollections: () => {
        set((state) => {
          return { storeProducts: [], storeCollections: [] };
        });
      },
    }),
    {
      name: "rules",
    }
  )
);
