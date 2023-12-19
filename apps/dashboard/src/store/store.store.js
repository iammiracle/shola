import { create } from "zustand";
import axios from "axios";
import { useAuthStore } from "./auth.store";

export const useStoreStore = create((set) => ({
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
          return { storeDetails: res?.data };
        });

        return {
          success: true,
          data: res?.data,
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
}));
