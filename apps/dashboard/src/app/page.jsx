/* eslint-disable @next/next/no-img-element */
"use client";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect } from "react";
import { useAuthStore } from "@/store/auth.store";
import notification from "@/app/[storeid]/components/notification";
import { useStoreStore } from "@/store/store.store";
import { useRulesStore } from "@/store/rules.store";
import StoreModal from "./[storeid]/components/store.modal";

import { Suspense } from "react";

const Home = () => {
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
  const getLoggedInUser = useAuthStore((state) => state.getLoggedInUser);
  const getUserDetailsFromPasswordless = useAuthStore(
    (state) => state.getUserDetailsFromPasswordless
  );

  const resetAuth = useAuthStore((state) => state.resetAuth);
  const resetStore = useStoreStore((state) => state.resetStore);
  const resetRules = useRulesStore((state) => state.resetRules);
  const resetProductsAndCollections = useRulesStore(
    (state) => state.resetProductsAndCollections
  );

  useEffect(() => {
    resetProductsAndCollections();
    resetRules();
  }, []);

  const getLoggedInProfile = async () => {
    getLoggedInUser()
      .then((res) => {
        console.log("");
      })
      .catch((err) => {
        console.log(err);
        resetAuth();
        resetStore();
        resetRules();
        router.replace("/auth/login");
      });
  };

  const getUserPasswordLess = async () => {
    if (!token) return;
    getUserDetailsFromPasswordless(token)
      .then((res) => {
        console.log("");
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
    if (token) {
      localStorage.clear();
      getUserPasswordLess();
    }
  }, [token]);

  const getStoreDetails = () => {
    getStore()
      .then((res) => {
        console.log("");
      })
      .catch((error) => {
        console.error(error);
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
    if (user_data && storeDetails && token) {
      router.replace(`/${storeDetails[0]?.slug}`);
    }
  }, [user_data, storeDetails, token]);

  // go to store if only has one store
  useEffect(() => {
    if (user_data && storeDetails && storeDetails?.length === 1) {
      router.replace(`/${storeDetails[0]?.slug}`);
    }
  }, [user_data, storeDetails]);

  // useEffect(() => {
  //   getStoreDetails();
  // }, [token]);

  useEffect(() => {
    if (!user_data && !storeDetails && !token) {
      setTimeout(() => {
        console.log("go to login - no user, no store, no token");
        router.replace("/auth/login");
      }, 2000);
    }
    if (!user_data) {
      setTimeout(() => {
        console.log("go to login - no user");
        router.replace("/auth/login");
      }, 2000);
    }
  }, [user_data, storeDetails, token]);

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
      <section className="py-10 bg-white sm:py-16 lg:py-24 w-full h-full relative">
        <StoreModal
          storeDetails={storeDetails}
          firstName={user_data?.data?.data?.first_name ?? ""}
          isLoading={
            !storeDetails ||
            !user_data ||
            token ||
            (user_data && storeDetails?.length === 1)
          }
        />
      </section>
    </Suspense>
  );
};

export default Home;
