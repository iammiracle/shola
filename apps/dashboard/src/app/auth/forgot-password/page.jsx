/* eslint-disable @next/next/no-img-element */
"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import notification from "@/app/[storeid]/components/notification";
import { Suspense } from "react";

const ResetPassword = () => {
  const params = useSearchParams();
  const token = params.get("token");
  const requestPasswordReset = useAuthStore(
    (state) => state.requestPasswordReset
  );
  const completeResetPassword = useAuthStore(
    (state) => state.completeResetPassword
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const requestReset = (ev) => {
    ev.preventDefault();
    setLoading(true);
    requestPasswordReset(email)
      .then((res) => {
        if (res?.success) {
          notification({
            message: "Password reset link sent successfully.",
            status: "success",
          });
          router.push("/auth/login");
        } else {
          notification({
            message: res?.data ?? "Error requesting link. Please try again.",
            status: "error",
          });
        }
      })
      .catch((error) => {
        console.error("error", error);
        notification({
          message: error?.message ?? "Error requesting link. Please try again.",
          status: "error",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const saveNewPass = (ev) => {
    ev.preventDefault();
    setLoading(true);
    completeResetPassword(token, password)
      .then((res) => {
        if (res?.success) {
          notification({
            message: "Password reset successfully.",
            status: "success",
          });
          router.push("/auth/login");
        } else {
          notification({
            message: res?.data ?? "Error resetting password. Please try again.",
            status: "error",
          });
        }
      })
      .catch((error) => {
        console.error("error", error);
        notification({
          message:
            error?.message ?? "Error resetting password. Please try again.",
          status: "error",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    document.title = "Bargain / Forgot Password";

    return () => {
      document.title = "Bargain";
    };
  }, []);

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  if (!isReady) return null;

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
                      disabled={loading}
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
                      disabled={loading}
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
                Remember Password?{" "}
                <Link
                  href="/auth/login"
                  className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                  Login
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </Suspense>
  );
};

export default ResetPassword;
