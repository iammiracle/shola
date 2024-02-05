/* eslint-disable @next/next/no-img-element */
"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import notification from "@/app/[storeid]/components/notification";

import { Suspense } from "react";
import { useStoreStore } from "@/store/store.store";
import { useRulesStore } from "@/store/rules.store";

const Login = () => {
  const params = useSearchParams();
  const token = params.get("token");
  const authenticateUser = useAuthStore((state) => state.authenticateUser);
  const activateAccount = useAuthStore((state) => state.activateAccount);
  const resetAuth = useAuthStore((state) => state.resetAuth);
  const resetStore = useStoreStore((state) => state.resetStore);
  const resetRules = useRulesStore((state) => state.resetRules);
  const resetProductsAndCollections = useRulesStore(
    (state) => state.resetProductsAndCollections
  );

  // useEffect(() => {
  //   localStorage.removeItem("activeShop");
  // }, []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [rememberMe, setRememberMe] = useState(false);
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const subscribeToPlan = useStoreStore((state) => state.subscribeToPlan);

  const [loadingChargeURL, setLoadingChargeURL] = useState(false);

  const getBillingLink = (slug) => {
    setLoadingChargeURL(true);
    subscribeToPlan(slug)
      .then((res) => {
        if (res?.success) {
          window.location.href = res?.data?.billing_url;
          resetAuth();
          resetStore();
          resetRules();
          router.replace("/auth/login");
        } else {
          notification({
            message:
              res?.data ?? "Error getting billing info. Please try again.",
            status: "error",
          });
        }
      })
      .catch((error) => {
        notification({
          message:
            error?.message ?? "Error getting billing info. Please try again.",
          status: "error",
        });
      })
      .finally(() => {
        setLoadingChargeURL(false);
      });
  };

  const authenticate = (ev) => {
    ev.preventDefault();
    setLoading(true);
    authenticateUser({ email, password })
      .then((res) => {
        if (res?.success) {
          if (!res?.data) {
            // no store - go to /welcome
            router.push("/");
            return;
          }
          // check if res.data length is 0
          if (res?.data?.length === 0) {
            notification({
              message: "No stores found.",
              status: "error",
            });
            resetAuth();
            resetStore();
            resetRules();
            router.replace("/auth/login");
            return;
          }
          // check if active
          if (!res?.data?.active) {
            notification({
              message: "Store not activated. Redirecting...",
              status: "error",
            });
            getBillingLink(res?.data?.slug);
            return;
          }
          notification({
            message: "Logged in successfully.",
            status: "success",
          });
          router.push("/");
          // router.push(`/${res?.data?.slug}`);
        } else {
          notification({
            message: res?.data ?? "Error logging in. Please try again.",
            status: "error",
          });
        }
      })
      .catch((error) => {
        notification({
          message: error?.message ?? "Error logging in. Please try again.",
          status: "error",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const activate = () => {
    activateAccount(token)
      .then((res) => {
        if (res?.success) {
          notification({
            message: "Account activated successfully. Please login.",
            status: "success",
          });
        } else {
          notification({
            message: "Error activating account. Please try again.",
            status: "error",
          });
        }
      })
      .catch((error) => {
        notification({
          message:
            error?.message ?? "Error activating account. Please try again.",
          status: "error",
        });
      });
  };

  useEffect(() => {
    if (token) {
      activate();
    }
  }, [token]);

  useEffect(() => {
    document.title = "Bargain / Login";

    return () => {
      document.title = "Bargain";
    };
  }, []);

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  const user_data = useAuthStore((state) => state.user_data);

  useEffect(() => {
    if (user_data && !loadingChargeURL) {
      router.replace("/");
    }
  }, [user_data, loadingChargeURL]);

  if (!isReady || user_data) return null;

  return (
    <Suspense
      fallback={
        <div className="w-full h-[400px] flex justify-center items-center flex-col gap-6">
          <img className="w-auto h-12 mx-auto" src="/bargain.png" alt="" />
          <svg
            className="w-10 h-10 text-gray-300 animate-spin"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            ></circle>
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            ></path>
          </svg>
        </div>
      }
    >
      <section className="py-8 sm:py-10 lg:py-12 bg-white">
        <div className="px-4 mx-auto sm:px-6 lg:px-8 max-w-4xl">
          <div className="max-w-md mx-auto">
            <div className="text-center">
              <img className="w-auto h-12 mx-auto" src="/bargain.png" alt="" />
              <h1 className="mt-12 text-3xl font-bold text-gray-900">
                Login to Bargain
              </h1>
            </div>

            <div className="mt-12">
              <button
                type="button"
                className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-gray-600 transition-all duration-200 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 hover:bg-gray-50 hover:text-gray-900"
              >
                <img className="w-5 h-5 mr-2" src="/shopify.svg" alt="" />
                Sign in with Shopify
              </button>
            </div>

            <div className="relative mt-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200"></div>
              </div>

              <div className="relative flex justify-center">
                <span className="px-2 text-sm text-gray-400 bg-white">or</span>
              </div>
            </div>

            <form className="mt-4">
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="email"
                    className="text-sm font-bold text-gray-900"
                  >
                    Email
                  </label>
                  <div className="mt-2">
                    <input
                      onChange={(e) => setEmail(e.target.value)}
                      type="email"
                      name="email"
                      id="email"
                      placeholder="Email address"
                      value={email}
                      required
                      className="border block w-full px-4 py-3 text-gray-900 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="text-sm font-bold text-gray-900"
                    >
                      Password
                    </label>

                    <Link
                      href="/auth/forgot-password"
                      className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                    >
                      Forgot Password?
                    </Link>
                  </div>
                  <div className="mt-2">
                    <input
                      onChange={(e) => setPassword(e.target.value)}
                      type="password"
                      name="password"
                      id="password"
                      minLength={8}
                      placeholder="Password (min. 8 character)"
                      value={password}
                      required
                      className="border block w-full px-4 py-3 text-gray-900 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                    />
                  </div>
                </div>

                <label
                  htmlFor="remember-password"
                  className="relative flex items-center"
                >
                  <div className="flex items-center h-5">
                    <input
                      type="checkbox"
                      name="remember-password"
                      id="remember-password"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-600"
                    />
                  </div>

                  <div className="ml-3">
                    <span className="text-sm font-medium text-gray-900">
                      Remember Me
                    </span>
                  </div>
                </label>

                <div>
                  <button
                    onClick={authenticate}
                    disabled={loading}
                    type="submit"
                    className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-white transition-all duration-200 bg-indigo-600 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 hover:bg-indigo-500"
                  >
                    Sign in
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>
    </Suspense>
  );
};

export default Login;
