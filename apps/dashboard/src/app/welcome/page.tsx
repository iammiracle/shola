"use client";
/* eslint-disable @next/next/no-img-element */

import { useStoreStore } from "@/store/store.store";
import React, { useEffect, useState } from "react";
import notification from "../[storeid]/components/notification";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

export default function WelcomePage() {
  const [connectionUrl, setConnectionUrl] = useState<string>("");
  const [activeIntegration, setActiveIntegration] = useState<string>("Shopify");

  const params = useSearchParams();

  const store = params.get("store-created");

  const getPlaceholder = () => {
    switch (activeIntegration) {
      case "Shopify":
        return "Enter store url (e.g. store.myshopify.com)";
      case "WooCommerce":
        return "Enter store url (e.g. store.wordpress.com)";
      case "Wallet":
        return "Enter wallet url (e.g. https://walletconnect.io)";

      default:
        break;
    }
  };

  const connectShopifyStore = useStoreStore(
    (state) => state.connectShopifyStore
  );

  const connectShopify = () => {
    connectShopifyStore(connectionUrl)
      .then((res: any) => {
        if (res?.success) {
          console.log(res?.data?.auth_url);
          window.location.href = res?.data?.auth_url;
        } else {
          notification({
            message: "Error connecting shopify. Please try again.",
            status: "error",
          });
          console.log("error", res);
        }
      })
      .catch((error: any) => {
        console.log("error", error);
        notification({
          message: "Error connecting shopify. Please try again.",
          status: "error",
        });
      });
  };

  const getStore = useStoreStore((state) => state.getStore);
  const storeDetails = useStoreStore((state) => state.storeDetails);

  const router = useRouter();

  console.log(storeDetails);

  const getStoreDetails = () => {
    getStore()
      .then((res: any) => {
        if (res?.success) {
          console.log(res?.data);
          // router.push(`/${res?.data?.data[0]?.slug}`);
        } else {
          notification({
            message: "Error getting store. Please try again.",
            status: "error",
          });
          console.log("error", res);
        }
      })
      .catch((error: any) => {
        console.log("error", error);
        notification({
          message: "Error getting store. Please try again.",
          status: "error",
        });
      });
  };

  useEffect(() => {
    if (store === "success") {
      getStoreDetails();
    }
    if (store && store !== "success") {
      notification({
        message: "Error connecting store. Please try again.",
        status: "error",
      });
    }
  }, [store]);

  return (
    <div className="fixed inset-0 z-[300] flex h-full w-full items-center justify-center bg-white backdrop:blur-md md:fixed">
      <div className="relative w-full max-w-xl mx-auto overflow-hidden bg-white rounded-xl shadow-md">
        {store !== "success" && (
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <p className="text-xl font-bold text-gray-900">
                  Connect your wallet
                </p>
                <p className="mt-1 text-base font-medium text-gray-500">
                  Lorem ipsum dolor sit amet, consectetur.
                </p>
              </div>
            </div>

            <div className="mt-8 space-y-6 sm:mt-16">
              <div className="text-center sm:text-left">
                <p className="text-lg font-bold text-gray-900">Choose Wallet</p>
                <p className="mt-1 text-sm font-medium text-gray-500">
                  Lorem ipsum dolor sit amet, consectetur.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 text-center sm:grid-cols-3">
                <div
                  onClick={() => setActiveIntegration("Shopify")}
                  className={`overflow-hidden transition-all duration-200 bg-white border cursor-pointer rounded-xl hover:bg-gray-50 ${
                    activeIntegration === "Shopify"
                      ? "border-gray-900"
                      : "border-gray-200"
                  }`}
                >
                  <div className="px-4 py-5">
                    <img
                      className="w-auto h-8 mx-auto"
                      src="/shopify.svg"
                      alt=""
                    />
                    <p className="mt-3 text-sm font-bold text-gray-900">
                      Shopify
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => setActiveIntegration("WooCommerce")}
                  className={`overflow-hidden transition-all duration-200 bg-white border  cursor-pointer rounded-xl hover:border-gray-400 hover:bg-gray-50 ${
                    activeIntegration === "WooCommerce"
                      ? "border-gray-900"
                      : "border-gray-200"
                  }`}
                >
                  <div className="px-4 py-5">
                    <img
                      className="w-auto h-8 mx-auto"
                      src="/woocommerce.svg"
                      alt=""
                    />
                    <p className="mt-3 text-sm font-bold text-gray-900">
                      WooCommerce
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => setActiveIntegration("Wallet")}
                  className={`overflow-hidden transition-all duration-200 bg-white border cursor-pointer rounded-xl hover:border-gray-400 hover:bg-gray-50 ${
                    activeIntegration === "Wallet"
                      ? "border-gray-900"
                      : "border-gray-200"
                  }`}
                >
                  <div className="px-4 py-5">
                    <img
                      className="w-auto h-8 mx-auto"
                      src="https://landingfoliocom.imgix.net/store/collection/niftyui/images/connect-wallet/1/wallet-connect-logo.png"
                      alt=""
                    />
                    <p className="mt-3 text-sm font-bold text-gray-900">
                      Wallet Connect
                    </p>
                  </div>
                </div>
              </div>
              <div>
                <div className="mt-2">
                  <input
                    type="url"
                    name="url"
                    id="url"
                    placeholder={getPlaceholder()}
                    value={connectionUrl}
                    onChange={(e) => setConnectionUrl(e.target.value)}
                    className="border block w-full px-4 text-gray-900 py-3 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (activeIntegration === "Shopify") {
                    connectShopify();
                  }
                }}
                className="inline-flex items-center justify-center w-full px-6 py-4 text-xs font-bold tracking-widest text-white uppercase transition-all duration-200 bg-gray-900 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:bg-gray-700"
              >
                Connect
              </button>
            </div>
          </div>
        )}
        {store === "success" && (
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between">
              <div className="flex-1 gap-6 flex flex-col">
                <h2 className="text-xl font-bold text-gray-900">
                  {activeIntegration} Connected Successfully
                </h2>
                <p className="mt-1 text-base font-medium text-gray-500">
                  Your store has been created and activated.
                </p>
                <Link
                  href={storeDetails ? `/${storeDetails[0]?.slug}` : "/"}
                  className="inline-flex items-center justify-center w-full px-6 py-4 text-xs font-bold tracking-widest text-white uppercase transition-all duration-200 bg-gray-900 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:bg-gray-700"
                >
                  Continue
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
