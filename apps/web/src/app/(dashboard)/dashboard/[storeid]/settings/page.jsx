/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useEffect, useState } from "react";
import Frame from "@/features/dashboard/components/frame";

import { Suspense } from "react";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useStoreStore } from "@/features/dashboard/store/store.store";
import { useAuthStore } from "@/features/dashboard/store/auth.store";
import notification from "@/features/dashboard/components/notification";

const Settings = (props) => {
  const params = useSearchParams();
  const activeTab = params.get("tab");

  const storeDetails = useStoreStore((state) => state.storeDetails);
  const { storeid } = useParams();
  const router = useRouter();

  const user_data = useAuthStore((state) => state.user_data);
  const editProfile = useAuthStore((state) => state.editProfile);

  const updateStoreName = useStoreStore((state) => state.updateStoreName);

  useEffect(() => {
    if (storeDetails && storeid && storeDetails[0]) {
      // compare storeid with storeDetails[0].slug. if not equal, we redirect to /storeDetails[0].slug
      if (storeid !== storeDetails[0]?.slug) {
        router.replace(`/dashboard/${storeDetails[0]?.slug}`);
      }
    }
  }, [storeid, storeDetails]);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [emailAddress, setEmailAddress] = useState("");

  useEffect(() => {
    if (user_data) {
      setFirstName(user_data?.data?.data?.first_name);
      setLastName(user_data?.data?.data?.last_name);
      setEmailAddress(user_data?.data?.data?.email);
    }
  }, [user_data]);

  const [loading, setLoading] = useState(false);

  const updateProfile = (e) => {
    e.preventDefault();
    setLoading(true);
    const body = {
      first_name: firstName,
      last_name: lastName,
      email: emailAddress,
    };

    editProfile(body)
      .then((res) => {
        notification({
          message: "Profile updated successfully.",
          status: "success",
        });
      })
      .catch((error) => {
        console.error(error);
        notification({
          message:
            error?.message ?? "Error updating profile. Please try again.",
          status: "error",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const updateStore = (e) => {
    e.preventDefault();
    setLoading(true);
    updateStoreName(storeDetails[0]?.slug, storeDetails[0]?.name)
      .then((res) => {
        notification({
          message: "Store updated successfully.",
          status: "success",
        });
      })
      .catch((error) => {
        console.error(error);
        notification({
          message: error?.message ?? "Error updating store. Please try again.",
          status: "error",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    document.title = "Bargain / Settings";

    return () => {
      document.title = "Bargain";
    };
  }, []);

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
      <Frame>
        <div className="py-6">
          <div className="px-4 mx-auto sm:px-6 md:px-8">
            <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          </div>

          <div className="px-4 mx-auto mt-8 sm:px-6 md:px-8">
            <div className="w-full pb-1 overflow-x-auto">
              <div className="border-b border-gray-200">
                <nav className="flex -mb-px space-x-10">
                  <Link
                    href={`?tab=profile`}
                    className={`py-4 text-sm font-medium transition-all duration-200 border-b-2 hover:border-gray-300 whitespace-nowrap ${
                      activeTab === "profile"
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-gray-500"
                    }`}
                  >
                    Profile
                  </Link>
                  <Link
                    href={`?tab=store`}
                    className={`py-4 text-sm font-medium transition-all duration-200 border-b-2 hover:border-gray-300 whitespace-nowrap ${
                      activeTab === "store"
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-gray-500"
                    }`}
                  >
                    Store
                  </Link>

                  <Link
                    href={`?tab=password`}
                    className={`py-4 text-sm hidden font-medium transition-all duration-200 border-b-2 hover:border-gray-300 whitespace-nowrap ${
                      activeTab === "password"
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-gray-500"
                    }`}
                  >
                    Password
                  </Link>

                  <Link
                    href={`?tab=team`}
                    className={`py-4 text-sm hidden font-medium transition-all duration-200 border-b-2 hover:border-gray-300 whitespace-nowrap ${
                      activeTab === "team"
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-gray-500"
                    }`}
                  >
                    Team
                  </Link>

                  <Link
                    href={`?tab=plan`}
                    className={`py-4 text-sm hidden font-medium transition-all duration-200 border-b-2 hover:border-gray-300 whitespace-nowrap ${
                      activeTab === "plan"
                        ? "border-indigo-600 text-indigo-600"
                        : "border-transparent text-gray-500"
                    }`}
                  >
                    Account Plan
                  </Link>
                </nav>
              </div>
            </div>

            {activeTab === "profile" && (
              <>
                <div className="mt-6">
                  <p className="text-base font-bold text-gray-900">Profile</p>
                  <p className="mt-1 text-sm font-medium text-gray-500">
                    Manage your personal details and settings here.
                  </p>
                </div>
                <form action="#" method="POST" className="max-w-3xl mt-12">
                  <div className="space-y-8">
                    <div className="sm:grid sm:grid-cols-3 sm:gap-5 sm:items-start">
                      <label
                        htmlFor="first_name"
                        className="block text-sm font-bold text-gray-900 sm:mt-px sm:pt-2"
                      >
                        First & Last Name
                      </label>
                      <div className="mt-2 sm:mt-0 sm:col-span-2">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
                          <div>
                            <input
                              type="text"
                              name="first_name"
                              id="first_name"
                              value={firstName}
                              onChange={(e) => setFirstName(e.target.value)}
                              className="border block w-full px-4 py-3 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                            />
                          </div>

                          <div>
                            <input
                              type="text"
                              name="last_name"
                              id="last_name"
                              value={lastName}
                              onChange={(e) => setLastName(e.target.value)}
                              className="border block w-full px-4 py-3 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="sm:grid sm:grid-cols-3 sm:gap-5 sm:items-start">
                      <label
                        htmlFor="email"
                        className="block text-sm font-bold text-gray-900 sm:mt-px sm:pt-2"
                      >
                        Email Address
                      </label>
                      <div className="mt-2 sm:mt-0 sm:col-span-2">
                        <input
                          type="email"
                          name="email"
                          id="email"
                          value={emailAddress}
                          readOnly
                          onChange={(e) => setEmailAddress(e.target.value)}
                          className="border block w-full px-4 py-3 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 sm:mt-12">
                    <button
                      type="submit"
                      onClick={updateProfile}
                      className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold leading-5 text-white transition-all duration-200 bg-indigo-600 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 hover:bg-indigo-500"
                    >
                      Update
                    </button>
                  </div>
                </form>
              </>
            )}
            {activeTab === "password" && <div></div>}
            {activeTab === "store" && (
              <>
                <div className="mt-6">
                  <p className="text-base font-bold text-gray-900">Store</p>
                  <p className="mt-1 text-sm font-medium text-gray-500">
                    Manage your store details and settings here.
                  </p>
                </div>
                {storeDetails && (
                  <form action="#" method="POST" className="max-w-3xl mt-12">
                    <div className="space-y-8">
                      <div className="sm:grid sm:grid-cols-3 sm:gap-5 sm:items-start">
                        <label
                          htmlFor="store-name"
                          className="block text-sm font-bold text-gray-900 sm:mt-px sm:pt-2"
                        >
                          Store Name
                        </label>
                        <div className="mt-2 sm:mt-0 sm:col-span-2">
                          <input
                            type="text"
                            name="store-name"
                            id="store-name"
                            value={storeDetails[0]?.name}
                            readOnly
                            disabled
                            className="border block w-full px-4 py-3 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                          />
                        </div>
                      </div>
                      <div className="sm:grid sm:grid-cols-3 sm:gap-5 sm:items-start">
                        <label
                          htmlFor="store-name"
                          className="block text-sm font-bold text-gray-900 sm:mt-px sm:pt-2"
                        >
                          Store Type
                        </label>
                        <div className="mt-2 sm:mt-0 sm:col-span-2">
                          <input
                            type="text"
                            name="store-name"
                            id="store-name"
                            readOnly
                            disabled
                            value={storeDetails[0]?.type}
                            className="border block w-full px-4 py-3 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                          />
                        </div>
                      </div>
                      <div className="sm:grid sm:grid-cols-3 sm:gap-5 sm:items-start">
                        <label
                          htmlFor="website"
                          className="block text-sm font-bold text-gray-900 sm:mt-px sm:pt-2"
                        >
                          Website
                        </label>
                        <div className="mt-2 sm:mt-0 sm:col-span-2">
                          <div className="relative flex">
                            <div className="inline-flex items-center px-3 text-gray-900 border border-r-0 border-gray-300 rounded-l-lg bg-gray-50 sm:text-sm">
                              https://
                            </div>

                            <input
                              type="url"
                              name="website"
                              id="website"
                              readOnly
                              disabled
                              value={storeDetails[0]?.url}
                              className="border flex-1 block w-full min-w-0 px-4 py-3 placeholder-gray-500 border-gray-300 rounded-none rounded-r-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 sm:mt-12">
                      <button
                        type="submit"
                        onClick={updateStore}
                        disabled
                        className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold leading-5 text-white transition-all duration-200 bg-indigo-600 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 hover:bg-indigo-500"
                      >
                        Update
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}
            {activeTab === "team" && <div></div>}
            {activeTab === "plan" && <div></div>}
          </div>
        </div>
      </Frame>
    </Suspense>
  );
};

export default Settings;
