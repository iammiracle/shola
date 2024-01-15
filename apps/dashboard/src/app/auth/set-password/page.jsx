/* eslint-disable @next/next/no-img-element */
"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import notification from "@/app/[storeid]/components/notification";
import { useStoreStore } from "@/store/store.store";
import { useRulesStore } from "@/store/rules.store";

const ResetPassword = () => {
  const params = useSearchParams();
  const token = params.get("token");
  const requestPasswordReset = useAuthStore(
    (state) => state.requestPasswordReset
  );
  const completeResetPassword = useAuthStore(
    (state) => state.completeResetPassword
  );

  const [password, setPassword] = useState("");

  const router = useRouter();
  const requestReset = (ev) => {
    ev && ev.preventDefault();
    requestPasswordReset(emailQuery ?? email)
      .then((res) => {
        if (res?.success) {
          console.log(res);
          notification({
            message: "Password reset link sent successfully.",
            status: "success",
          });
          router.push("/auth/login-email");
        } else {
          notification({
            message: res?.data ?? "Error requesting link. Please try again.",
            status: "error",
          });
          console.log("error", res);
        }
      })
      .catch((error) => {
        console.log("error", error);
        notification({
          message: error?.message ?? "Error requesting link. Please try again.",
          status: "error",
        });
      });
  };

  const saveNewPass = (ev) => {
    ev.preventDefault();
    completeResetPassword(token, password)
      .then((res) => {
        if (res?.success) {
          console.log(res);
          notification({
            message: "Password reset successfully.",
            status: "success",
          });
          router.push("/auth/login-email");
        } else {
          notification({
            message: res?.data ?? "Error resetting password. Please try again.",
            status: "error",
          });
          console.log("error", res);
        }
      })
      .catch((error) => {
        console.log("error", error);
        notification({
          message:
            error?.message ?? "Error resetting password. Please try again.",
          status: "error",
        });
      });
  };

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  const getStore = useStoreStore((state) => state.getStore);

  const user_data = useAuthStore((state) => state.user_data);
  const getLoggedInUser = useAuthStore((state) => state.getLoggedInUser);

  const resetAuth = useAuthStore((state) => state.resetAuth);
  const resetStore = useStoreStore((state) => state.resetStore);
  const resetRules = useRulesStore((state) => state.resetRules);

  const getLoggedInProfile = async () => {
    getLoggedInUser(token)
      .then((res) => {
        console.log("user profile");
        console.log(res);
      })
      .catch((err) => {
        console.log(err);
        resetAuth();
        resetStore();
        resetRules();
        router.replace("/");
      });
  };

  useEffect(() => {
    if (token) {
      getLoggedInProfile();
    }
  }, [token]);

  const getStoreDetails = () => {
    getStore(token)
      .then((res) => {
        console.log("got store");
        console.log(res);
      })
      .catch((error) => {
        console.log("error", error);
        if (error?.message === "Store not found") {
          notification({
            message: "Store not found.",
            status: "error",
          });
          resetAuth();
          resetStore();
          resetRules();
          router.replace("/");
          return;
        }
        notification({
          message: error?.message ?? "Error getting store. Please try again.",
          status: "error",
        });
      });
  };

  useEffect(() => {
    if (token) {
      getStoreDetails();
    }
  }, [token]);

  if (!isReady) return null;

  return (
    <React.Fragment>
      <section className="py-8 sm:py-10 lg:py-12 bg-white">
        <div className="px-4 mx-auto sm:px-6 lg:px-8 max-w-4xl">
          <div className="max-w-md mx-auto">
            <div className="text-center">
              <img
                className="w-auto h-12 mx-auto"
                src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/logo-symbol.svg"
                alt=""
              />
              <h1 className="mt-12 text-3xl font-bold text-gray-900">
                Reset Password
              </h1>
              <p className="mt-4 text-sm font-medium text-gray-500">
                {token ? "Enter your new password" : "Enter your email address"}
              </p>
            </div>

            {token ? (
              <form className="mt-4">
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor=""
                      className="text-sm font-bold text-gray-900"
                    >
                      New Password
                    </label>
                    <div className="mt-2">
                      <input
                        onChange={(e) => setPassword(e.target.value)}
                        type="password"
                        name="password"
                        id="password"
                        minLength={8}
                        placeholder="New Password (min. 8 characters)"
                        value={password}
                        className="border block w-full px-4 text-gray-900 py-3 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                      />
                    </div>
                  </div>

                  <div>
                    <button
                      onClick={saveNewPass}
                      type="submit"
                      className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-white transition-all duration-200 bg-indigo-600 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 hover:bg-indigo-500"
                    >
                      Save New Password
                    </button>
                  </div>
                </div>
              </form>
            ) : (
              <form className="mt-4">
                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor=""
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
                        className="border block w-full px-4 text-gray-900 py-3 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                      />
                    </div>
                  </div>

                  <div>
                    <button
                      onClick={requestReset}
                      type="submit"
                      className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-white transition-all duration-200 bg-indigo-600 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 hover:bg-indigo-500"
                    >
                      Request Reset Password
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="mt-6 text-center">
              <p className="text-sm font-medium text-gray-900">
                Don&apos;t have an account?{" "}
                <Link
                  href="/auth/signup-email"
                  className="font-bold hover:underline"
                >
                  Sign up now
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </React.Fragment>
  );
};

export default ResetPassword;
