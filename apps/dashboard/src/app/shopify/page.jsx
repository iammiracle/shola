"use client";
import { useStoreStore } from "@/store/store.store";
/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useState } from "react";
import notification from "../[storeid]/components/notification";
import { useSearchParams } from "next/navigation";

export default function ConnectShopify() {
  const params = useSearchParams();

  const shop = params.get("shop");

  useEffect(() => {
    if (shop) {
      localStorage.setItem("activeShop", shop);
    }
  }, [shop]);

  const connectShopifyStore = useStoreStore(
    (state) => state.connectShopifyStore
  );

  const connectShopify = () => {
    connectShopifyStore(shop)
      .then((res) => {
        if (res?.success) {
          console.log("success", res);
          console.log(res?.data?.auth_url);
          window.location.href = res?.data?.auth_url;
        } else {
          notification({
            message: "Error initializing your store. Please try again.",
            status: "error",
          });
          console.log("error", res);
        }
      })
      .catch((error) => {
        console.log("error", error);
        notification({
          message: "Error initializing your store. Please try again.",
          status: "error",
        });
      });
  };

  useEffect(() => {
    if (shop) {
      connectShopify();
    }
  }, [shop]);

  return (
    <section class="py-10 bg-white sm:py-16 lg:py-24 w-full h-full relative">
      <div class="px-4 mx-auto sm:px-6 lg:px-8 max-w-7xl">
        {shop && (
          <>
            <p class="mt-6 text-base text-center text-gray-600 italic">
              Connecting to your store...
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
          </>
        )}
      </div>
    </section>
  );
}
