import { create } from "zustand"
import type { StoreApi, UseBoundStore } from "zustand"
import { persist } from "zustand/middleware"
import axios from "axios"
import { useStoreStore } from "./store.store"
import { apiErrorMessage } from "./types"
import type { Store, User, UserData } from "./types"
import { env } from "@/lib/env"

type LoginData = { email: string; password: string }
type RegisterData = {
  email: string
  password: string
  first_name: string
  last_name: string
}

type AuthState = {
  user_data: UserData | null
  authenticateUser: (
    login_data: LoginData
  ) => Promise<{ success: boolean; data: Store | null | undefined } | undefined>
  getUserDetailsFromPasswordless: (
    token: string
  ) => Promise<{ success: boolean; data: unknown }>
  registerUser: (
    user_data: RegisterData
  ) => Promise<{ success: boolean; data: unknown } | undefined>
  editProfile: (
    user_data: Pick<User, "first_name" | "last_name" | "email">
  ) => Promise<{ success: boolean; data: unknown } | undefined>
  getLoggedInUser: (
    token?: string
  ) => Promise<{ success: boolean; data: unknown }>
  resetAuth: () => void
}

export const useAuthStore: UseBoundStore<StoreApi<AuthState>> =
  create<AuthState>()(
    persist(
      (set) => ({
        user_data: null,

        authenticateUser: async (login_data) => {
          try {
            const res = await axios.postForm(`${env.apiUrl}auth/login/`, {
              username: login_data["email"],
              password: login_data["password"],
            })

            if (res?.data) {
              set(() => {
                return { user_data: res?.data }
              })

              useStoreStore.getState().setStore(res?.data?.data?.data?.stores)
              return {
                success: true,
                data: res?.data?.data?.data?.stores[0],
              }
            }
          } catch (error) {
            if ((error as Error)?.message === "Store not found") {
              return {
                success: true,
                data: null,
              }
            }
            throw new Error("Invalid credentials")
          }
        },

        getUserDetailsFromPasswordless: async (token) => {
          try {
            // /api/v1/auth/passwordless-login/{token}/
            const res = await axios.get(
              `${env.apiUrl}auth/passwordless-login/${token}/`
            )
            const userData = {
              data: {
                data: res?.data?.data?.data,
              },
              access_token:
                useAuthStore.getState().user_data?.access_token ?? token,
            }
            set(() => {
              return { user_data: userData }
            })
            useStoreStore.getState().setStore(res?.data?.data?.data?.stores)
            return {
              success: true,
              data: res?.data?.data,
            }
          } catch (error) {
            throw new Error(apiErrorMessage(error))
          }
        },

        registerUser: async (user_data) => {
          try {
            // endpoint: /api/auth/register
            // fields: email, password, first_name, last_name
            const res = await axios.post(`${env.apiUrl}auth/register/`, {
              email: user_data["email"],
              password: user_data["password"],
              first_name: user_data["first_name"],
              last_name: user_data["last_name"],
            })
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

        editProfile: async (user_data) => {
          try {
            // endpoint: /api/auth/profile
            // fields: first_name, last_name, email
            const res = await axios.patch(
              `${env.apiUrl}auth/update/`,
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
            )
            if (res?.data) {
              // update user_data.data.data to res?.data?.data
              const new_user_data = {
                ...useAuthStore.getState().user_data,
                data: {
                  ...useAuthStore.getState().user_data?.data,
                  data: res?.data?.data,
                },
              }
              set(() => {
                return { user_data: new_user_data }
              })
              return {
                success: true,
                data: res?.data,
              }
            }
          } catch (error) {
            throw new Error(apiErrorMessage(error))
          }
        },

        getLoggedInUser: async (token) => {
          try {
            if (!useAuthStore.getState().user_data?.access_token && !token)
              return {
                success: true,
                data: [],
              }
            // /api/v1/auth/me/
            const res = await axios.get(`${env.apiUrl}auth/me/`, {
              headers: {
                Authorization: `Bearer ${
                  useAuthStore.getState().user_data?.access_token ?? token
                }`,
              },
            })
            const userData = {
              data: {
                data: res?.data?.data,
              },
              access_token:
                useAuthStore.getState().user_data?.access_token ?? token,
            }
            useStoreStore.getState().setStore(res?.data?.data?.stores)
            // check if no stores
            if (res?.data?.data?.stores?.length === 0) {
              localStorage.clear()
              setTimeout(() => {
                window.location.href = "/"
              }, 1000)
              throw new Error(
                "No stores found. Please install the app on your Shopify store."
              )
            }
            set(() => {
              return { user_data: userData }
            })
            return {
              success: true,
              data: res?.data?.data,
            }
          } catch (error) {
            throw new Error(apiErrorMessage(error))
          }
        },
        resetAuth: () => {
          set(() => {
            return { user_data: null }
          })
        },
      }),
      {
        name: "auth",
      }
    )
  )
