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

  const router = useRouter();

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  const getStore = useStoreStore((state) => state.getStore);

  const user_data = useAuthStore((state) => state.user_data);
  const storeDetails = useStoreStore((state) => state.storeDetails);
  console.log("user_data", user_data);
  console.log("storeDetails", storeDetails);
  const getLoggedInUser = useAuthStore((state) => state.getLoggedInUser);

  const resetAuth = useAuthStore((state) => state.resetAuth);
  const resetStore = useStoreStore((state) => state.resetStore);
  const resetRules = useRulesStore((state) => state.resetRules);

  const getLoggedInProfile = async () => {
    getLoggedInUser(token)
      .then((res) => {
        console.log("got profile");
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
        console.log("got store", !!res);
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

  // useEffect(() => {
  //   if (user_data && storeDetails) {
  //     router.replace(`/${storeDetails[0]?.slug}`);
  //   }
  // }, [user_data, storeDetails]);

  useEffect(() => {
    if (token) {
      getStoreDetails();
    }
  }, [token]);

  if (!isReady) return null;

  return (
    <section class="py-10 bg-white sm:py-16 lg:py-24 w-full h-full relative">
      <div class="px-4 mx-auto sm:px-6 lg:px-8 max-w-7xl">
        <div class="max-w-2xl mx-auto text-center">
          <svg
            class="mx-auto w-14 h-14"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="1"
              d="M15 13l-3 3m0 0l-3-3m3 3V8m0 13a9 9 0 110-18 9 9 0 010 18z"
            />
          </svg>
          <h2 class="mt-10 text-3xl font-bold leading-tight text-black sm:text-4xl lg:text-5xl">
            Welcome!
          </h2>
          <p class="max-w-xl mx-auto mt-4 text-base leading-relaxed text-gray-600">
            Amet minim mollit non deserunt ullamco est sit aliqua dolor do amet
            sint. Velit officia consequat duis.
          </p>
        </div>
        {storeDetails?.length > 0 && (
          <div className="w-full flex flex-col gap-4 items-center mt-8">
            {storeDetails?.map((store) => (
              <div
                key={store?.slug}
                className="flex flex-col gap-4 bg-white p-4 rounded-lg shadow-md relative pr-12 pt-10"
              >
                <span className="px-4 py-1 rounded-full w-max h-max bg-indigo-100 text-indigo-400 text-xs font-medium absolute top-2 right-2">
                  {store?.type}
                </span>
                <div className="flex flex-col gap-2">
                  <p className="text-xl font-bold text-gray-700">
                    {store?.name}
                  </p>
                  <p className="text-sm text-gray-500">{store?.url}</p>
                </div>
                <button
                  className="text-sm text-blue-500 font-semibold hover:underline"
                  onClick={() => {
                    localStorage.setItem("activeShop", store?.url);
                    router.replace(`/${store?.slug}`);
                  }}
                >
                  Go to store
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ResetPassword;
