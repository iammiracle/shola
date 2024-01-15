/* eslint-disable @next/next/no-img-element */
"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth.store";
import notification from "@/app/[storeid]/components/notification";
import { useStoreStore } from "@/store/store.store";
import { useRulesStore } from "@/store/rules.store";
import StoreModal from "./[storeid]/components/store.modal";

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
        console.log("got profile", res);
      })
      .catch((err) => {
        console.log(err);
        resetAuth();
        resetStore();
        resetRules();
        router.replace("/auth/login");
      });
  };

  useEffect(() => {
    getLoggedInProfile();
  }, [token]);

  const getStoreDetails = () => {
    getStore(token)
      .then((res) => {
        console.log("got store", res);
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
          router.replace("/auth/login");
          return;
        }
        notification({
          message: error?.message ?? "Error getting store. Please try again.",
          status: "error",
        });
      });
  };

  useEffect(() => {
    if (user_data && storeDetails?.map((x) => x?.type)?.length === 1) {
      router.replace(`/${storeDetails[0]?.slug}`);
    }
  }, [user_data, storeDetails]);

  useEffect(() => {
    getStoreDetails();
  }, [token]);

  useEffect(() => {
    if (!user_data && !storeDetails && !token) {
      setTimeout(() => {
        router.replace("/auth/login");
      }, 1000);
    }
  }, [user_data, storeDetails, token]);

  if (!isReady) return null;

  return (
    <section class="py-10 bg-white sm:py-16 lg:py-24 w-full h-full relative">
      <div class="px-4 mx-auto sm:px-6 lg:px-8 max-w-7xl">
        {(token || user_data) && !storeDetails && (
          <div className="hidden">
            <p class="mt-6 text-base text-center text-gray-600 italic">
              {token ? "Loggin you in..." : "Getting your stores..."}
            </p>
            <div className="flex items-center mt-4 justify-center">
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
          </div>
        )}
        {storeDetails?.length > 1 && !token && (
          <div className="w-full hidden flex-col gap-4 items-center mt-8">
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
                  className="text-sm text-blue-500 w-max self-start text-left font-semibold hover:underline"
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

      <StoreModal
        storeDetails={storeDetails}
        firstName={user_data?.data?.data?.first_name ?? ""}
        isLoading={
          !storeDetails ||
          !user_data ||
          (user_data && storeDetails?.length === 1)
        }
      />
    </section>
  );
};

export default ResetPassword;
