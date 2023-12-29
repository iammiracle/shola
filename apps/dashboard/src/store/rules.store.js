import { create } from "zustand";
import axios from "axios";
import { useAuthStore } from "./auth.store";

import { persist, createJSONStorage } from "zustand/middleware";
import { useStoreStore } from "./store.store";

export const useRulesStore = create(
  persist(
    (set) => ({
      storeRules: [],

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
          if (res?.data) {
            console.log(res?.data?.data);
            set((state) => {
              return { storeRules: res?.data?.data };
            });

            return {
              success: true,
              data: res?.data?.data,
            };
          }
        } catch (error) {
          console.log(error);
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
          if (res?.data) {
            console.log(res?.data?.data);
            // set((state) => {
            //   return { storeRules: [...state.storeRules, res?.data?.data] };
            // });

            return {
              success: true,
              data: res?.data?.data,
            };
          }
        } catch (error) {
          console.log(error);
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
          if (res?.data) {
            console.log(res?.data?.data);
            // set((state) => {
            //   return { storeRules: [...state.storeRules, res?.data?.data] };
            // });

            return {
              success: true,
              data: res?.data?.data,
            };
          }
        } catch (error) {
          console.log(error);
          throw new Error("Error getting store rule");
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
          console.log(res?.data);
          return {
            success: true,
            data: res?.data?.data,
          };
        } catch (error) {
          console.log(error?.response?.data || error);
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      }
    }),
    {
      name: "rules",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
