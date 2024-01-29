import { create } from "zustand";
import Cookies from "js-cookie";
import axios from "axios";
import { useStoreStore } from "./store.store";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      user_data: null,

      authenticateUser: async (login_data) => {
        try {
          const res = await axios.postForm(
            `${process.env.NEXT_PUBLIC_API}auth/login/`,
            {
              username: login_data["email"],
              password: login_data["password"],
            }
          );

          if (res?.data) {
            console.log("setting as", res?.data);
            set((state) => {
              return { user_data: res?.data };
            });

            // const storeRes = await useStoreStore.getState().getStore();
            // console.log(storeRes?.data);
            console.log(res?.data?.data, "store");
            return {
              success: true,
              data: res?.data?.data?.data?.stores[0],
            };
          }
        } catch (error) {
          console.log(error?.response?.status ?? error?.message);
          if (error?.message === "Store not found") {
            return {
              success: true,
              data: null,
            };
          }
          throw new Error("Invalid credentials");
        }
      },

      getUserDetailsFromPasswordless: async (token) => {
        try {
          // /api/v1/auth/passwordless-login/{token}/
          const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API}auth/passwordless-login/${token}/`
          );
          console.log(res?.data?.data, "passwordless");
          const userData = {
            data: {
              data: res?.data?.data?.data,
            },
            access_token:
              useAuthStore.getState().user_data?.access_token ?? token,
          };
          console.log("setting", userData);
          set((state) => {
            return { user_data: userData };
          });
          return {
            success: true,
            data: res?.data?.data,
          };
        } catch (error) {
          console.log(error?.response?.data || error);
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },

      registerUser: async (user_data) => {
        try {
          // endpoint: /api/auth/register
          // fields: email, password, first_name, last_name
          const res = await axios.post(
            `${process.env.NEXT_PUBLIC_API}auth/register/`,
            {
              email: user_data["email"],
              password: user_data["password"],
              first_name: user_data["first_name"],
              last_name: user_data["last_name"],
            }
          );
          if (res?.data) {
            return {
              success: true,
              data: res?.data?.data,
            };
          }
        } catch (error) {
          console.log(error?.response || error);
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },

      activateAccount: async (token) => {
        try {
          // endpoint: /api/auth/account-verification/token
          const res = await axios.post(
            `${process.env.NEXT_PUBLIC_API}auth/account-verification/${token}/`
          );
          if (res?.data) {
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

      resendActivationEmail: async (email) => {
        try {
          // endpoint: /api/auth/resend-account-verification
          // fields: email
          const res = await axios.post(
            `${process.env.NEXT_PUBLIC_API}auth/resend-account-verification/`,
            {
              email: email,
            }
          );
          if (res?.data) {
            return {
              success: true,
              data: res?.data,
            };
          }
        } catch (error) {
          console.log(error?.response || error);
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },

      requestPasswordReset: async (email) => {
        try {
          // endpoint: /api/auth/reset-password
          // fields: email
          const res = await axios.post(
            `${process.env.NEXT_PUBLIC_API}auth/reset-password/`,
            {
              email: email,
            }
          );
          console.log(res?.status);
          if (res?.status === 200) {
            return {
              success: true,
            };
          }
        } catch (error) {
          console.log(error?.response || error);
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },

      completeResetPassword: async (token, new_password) => {
        try {
          // endpoint: /api/auth/password-reset/complete/token
          // fields: password
          const res = await axios.post(
            `${process.env.NEXT_PUBLIC_API}auth/password-reset/complete/${token}/`,
            {
              password: new_password,
            }
          );
          if (res?.data) {
            return {
              success: true,
              data: res?.data,
            };
          }
        } catch (error) {
          console.log(error?.response || error);
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },

      editProfile: async (user_data) => {
        try {
          // endpoint: /api/auth/profile
          // fields: first_name, last_name, email
          const res = await axios.patch(
            `${process.env.NEXT_PUBLIC_API}auth/update/`,
            {
              first_name: user_data["first_name"],
              last_name: user_data["last_name"],
              email: user_data["email"],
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
            // update user_data.data.data to res?.data?.data
            const new_user_data = {
              ...useAuthStore.getState().user_data,
              data: {
                ...useAuthStore.getState().user_data?.data,
                data: res?.data?.data,
              },
            };
            console.log("setting as", new_user_data);
            set((state) => {
              return { user_data: new_user_data };
            });
            return {
              success: true,
              data: res?.data,
            };
          }
        } catch (error) {
          console.log(error?.response || error);
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },

      getLoggedInUser: async (token) => {
        try {
          if (!useAuthStore.getState().user_data?.access_token && !token)
            return {
              success: true,
              data: [],
            };
          // /api/v1/auth/me/
          const res = await axios.get(
            `${process.env.NEXT_PUBLIC_API}auth/me/`,
            {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token ?? token
                }`,
              },
            }
          );
          console.log(res?.data?.data);
          const userData = {
            data: {
              data: res?.data?.data,
            },
            access_token:
              useAuthStore.getState().user_data?.access_token ?? token,
          };
          console.log("setting", userData);
          set((state) => {
            return { user_data: userData };
          });
          return {
            success: true,
            data: res?.data?.data,
          };
        } catch (error) {
          console.log(error?.response || error);
          throw new Error(error?.response?.data?.detail ?? error?.message);
        }
      },
      resetAuth: () => {
        set((state) => {
          return { user_data: null };
        });
      },
    }),
    {
      name: "auth",
    }
  )
);
