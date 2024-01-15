/* eslint-disable @next/next/no-img-element */
"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import notification from "@/app/[storeid]/components/notification";

const Login = () => {
  const params = useSearchParams();
  const token = params.get("token");
  const authenticateUser = useAuthStore((state) => state.authenticateUser);
  const activateAccount = useAuthStore((state) => state.activateAccount);

  useEffect(() => {
    localStorage.removeItem("activeShop");
  }, []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [rememberMe, setRememberMe] = useState(false);
  const router = useRouter();

  const authenticate = (ev) => {
    ev.preventDefault();
    authenticateUser({ email, password })
      .then((res) => {
        if (res?.success) {
          console.log(res);
          if (!res?.data) {
            // no store - go to /welcome
            router.push("/welcome");
            return;
          }
          // check if active
          if (!res?.data?.active) {
            router.push("/welcome?status=inactive");
            return;
          }
          notification({
            message: "Logged in successfully.",
            status: "success",
          });
          router.push("/welcome");
          // router.push(`/${res?.data?.slug}`);
        } else {
          console.log(res);
          notification({
            message: res?.data ?? "Error logging in. Please try again.",
            status: "error",
          });
          console.log("error", res);
        }
      })
      .catch((error) => {
        console.log("error", error);
        notification({
          message: error?.message ?? "Error logging in. Please try again.",
          status: "error",
        });
      });
  };

  const activate = () => {
    activateAccount(token)
      .then((res) => {
        if (res?.success) {
          console.log(res);
          notification({
            message: "Account activated successfully. Please login.",
            status: "success",
          });
        } else {
          notification({
            message: "Error activating account. Please try again.",
            status: "error",
          });
          console.log("error", res);
        }
      })
      .catch((error) => {
        console.log("error", error);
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

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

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
                Login to Rareblocks
              </h1>
              <p className="mt-4 text-sm font-medium text-gray-500">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. Turpis
                morbi pulvinar venenatis non.
              </p>
            </div>

            <div className="mt-12">
              <button
                type="button"
                className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-gray-600 transition-all duration-200 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 hover:bg-gray-50 hover:text-gray-900"
              >
                <img
                  className="w-5 h-5 mr-2"
                  src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/previews/sign-in/1/google-logo.svg"
                  alt=""
                />
                Sign in with Google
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

            <form action="#" method="POST" className="mt-4">
              <div className="space-y-4">
                <div>
                  <label htmlFor="" className="text-sm font-bold text-gray-900">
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
                      className="border block w-full px-4 py-3 text-gray-900 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor=""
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
                    type="submit"
                    className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-white transition-all duration-200 bg-indigo-600 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 hover:bg-indigo-500"
                  >
                    Sign in
                  </button>
                </div>
              </div>
            </form>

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

export default Login;
