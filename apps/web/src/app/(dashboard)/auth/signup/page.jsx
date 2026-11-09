/* eslint-disable @next/next/no-img-element */
"use client";
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useAuthStore } from "@/features/dashboard/store/auth.store";
import notification from "@/features/dashboard/components/notification";

import Head from "next/head";
import { useRouter } from "next/navigation";

const Signup = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const registerUser = useAuthStore((state) => state.registerUser);

  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const createUser = async (ev) => {
    ev.preventDefault();
    if (!acceptedTerms) {
      notification({
        message: "Please accept the terms and conditions",
        status: "error",
      });
      return;
    }
    const body = {
      first_name: firstName,
      last_name: lastName,
      email,
      password,
    };
    registerUser(body)
      .then((res) => {
        notification({
          message:
            "Account created successfully. An activation link has been sent to your email.",
          status: "success",
        });
        // reset form
        setFirstName("");
        setLastName("");
        setEmail("");
        setPassword("");
      })
      .catch((err) => {
        notification({
          message: err?.message || "Error creating account. Please try again.",
          status: "error",
        });
      });
  };

  useEffect(() => {
    document.title = "Bargain / Sign up";

    return () => {
      document.title = "Bargain";
    };
  }, []);

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  const router = useRouter();

  const user_data = useAuthStore((state) => state.user_data);

  useEffect(() => {
    if (user_data) {
      router.replace("/dashboard");
    }
  }, [user_data]);

  if (!isReady || user_data) return null;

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
                Create free account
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
                Sign up with Google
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
                    First Name
                  </label>
                  <div className="mt-2">
                    <input
                      type="text"
                      name="first_name"
                      id="first_name"
                      placeholder="First Name"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="border block w-full px-4 py-3 text-gray-900 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="" className="text-sm font-bold text-gray-900">
                    Last Name
                  </label>
                  <div className="mt-2">
                    <input
                      type="text"
                      name="last_name"
                      id="last_name"
                      placeholder="Last Name"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="border block w-full px-4 py-3 text-gray-900 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="" className="text-sm font-bold text-gray-900">
                    Email
                  </label>
                  <div className="mt-2">
                    <input
                      type="email"
                      name="email"
                      id="email"
                      placeholder="Email address"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="border block w-full px-4 py-3 text-gray-900 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="" className="text-sm font-bold text-gray-900">
                    Password
                  </label>
                  <div className="mt-2">
                    <input
                      type="password"
                      name="password"
                      id="password"
                      placeholder="Password (min. 8 character)"
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                      className="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-600"
                    />
                  </div>

                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">
                      I agree to the{" "}
                      <span className="text-indigo-600 hover:underline">
                        Terms & Conditions
                      </span>
                    </p>
                  </div>
                </label>

                <div>
                  <button
                    type="submit"
                    disabled={
                      !acceptedTerms ||
                      !email ||
                      !password ||
                      !firstName ||
                      !lastName
                    }
                    onClick={createUser}
                    className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-white transition-all duration-200 bg-indigo-600 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-300"
                  >
                    Sign up
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-6 text-center">
              <p className="text-sm font-medium text-gray-900">
                Already have an account?{" "}
                <Link href="/auth/login" className="font-bold hover:underline">
                  Login now
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </React.Fragment>
  );
};

export default Signup;
