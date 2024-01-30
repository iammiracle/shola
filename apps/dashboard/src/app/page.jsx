/* eslint-disable @next/next/no-img-element */
"use client";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect } from "react";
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
  console.log("storeDetails", storeDetails);
  console.log("user_data", user_data);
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
    getLoggedInUser(token)
      .then((res) => {
        console.log("got profile", !!res);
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
        console.log("got profile", !!res);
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
    }
    // getLoggedInProfile();
    getUserPasswordLess();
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
      console.log("have token. going to store ...");
      router.replace(`/${storeDetails[0]?.slug}`);
    }
  }, [user_data, storeDetails, token]);

  // go to store if only has one store
  useEffect(() => {
    if (user_data && storeDetails && storeDetails?.length === 1) {
      router.replace(`/${storeDetails[0]?.slug}`);
    }
  }, [user_data, storeDetails]);

  useEffect(() => {
    getStoreDetails();
  }, [token]);

  useEffect(() => {
    if (!user_data && !storeDetails && !token) {
      console.log("no user, no store, no token. going to login ...");
      setTimeout(() => {
        router.replace("/auth/login");
      }, 1000);
    }
    if (!user_data) {
      console.log("no user. going to login ...");
      // setTimeout(() => {
      //   router.replace("/auth/login");
      // }, 1000);
    }
  }, [user_data, storeDetails, token]);

  if (!isReady) return null;

  return (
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
  );
};

export default ResetPassword;
