/* eslint-disable @next/next/no-img-element */
import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/features/dashboard/store/auth.store";
import { useStoreStore } from "@/features/dashboard/store/store.store";
import { useRulesStore } from "@/features/dashboard/store/rules.store";

export default function StoreModal({ storeDetails, firstName, isLoading }) {
  const apps = [
    {
      id: 0,
      name: "Shopify",
      image: "/shopify.svg",
      description: "Lorem ipsum dolor sit amet, consectetur adipis.",
    },
    {
      id: 1,
      name: "Mailchimp",
      image:
        "https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/table-stacked/7/mailchimp-logo.png",
      description: "Lorem ipsum dolor sit amet, consectetur adipis.",
    },
  ];

  const getLogo = (name) => {
    return (
      apps.find((app) => app?.name?.toLowerCase() === name?.toLowerCase())
        ?.image ?? "/shopify.svg"
    );
  };

  const resetAuth = useAuthStore((state) => state.resetAuth);
  const resetStore = useStoreStore((state) => state.resetStore);
  const resetRules = useRulesStore((state) => state.resetRules);
  const resetProductsAndCollections = useRulesStore(
    (state) => state.resetProductsAndCollections
  );

  const router = useRouter();

  return (
    <section className="fixed inset-0 z-[200] flex h-screen w-screen items-center justify-center bg-white">
      <div className="py-12 bg-white sm:py-16 lg:py-20 lg:pt-4 rounded-md min-w-[700px] min-h-[400px]">
        {!isLoading && (
          <img
            className="w-auto h-12 mx-auto absolute top-4 left-8"
            src="/bargain.png"
            alt=""
          />
        )}
        {!isLoading && (
          <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <div className="sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-lg font-bold text-gray-900">
                    Welcome back, {firstName}
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-500">
                    Select a store to begin your experience.
                  </p>
                </div>
              </div>

              <div className="flow-root mt-8">
                <div className="-my-5 divide-y divide-gray-200">
                  {storeDetails?.map((store) => (
                    <OneApp
                      key={store?.slug}
                      name={store?.name}
                      description={`${store?.url}`}
                      image={getLogo(store?.type)}
                      slug={store?.slug}
                      url={store?.url}
                    />
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  resetAuth();
                  resetStore();
                  resetRules();
                  resetProductsAndCollections();
                  localStorage.removeItem("activeShop");
                  router.replace("/auth/login");
                }}
                className="mt-1 text-sm font-medium text-gray-500"
              >
                Logout
              </button>
            </div>
          </div>
        )}
        {isLoading && (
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
        )}
      </div>
    </section>
  );
}

function OneApp({ name, description, image, slug, url }) {
  const router = useRouter();
  return (
    <div className="py-5">
      <div className="sm:flex sm:items-center sm:justify-between sm:space-x-5">
        <div className="flex items-center flex-1 min-w-0">
          <img
            className="flex-shrink-0 object-cover w-10 h-10 rounded-full"
            src={image}
            alt=""
          />
          <div className="flex-1 min-w-0 ml-4">
            <p className="text-sm font-bold text-gray-900 truncate">{name}</p>
            <p className="mt-1 text-sm font-medium text-gray-500 truncate">
              {description}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between mt-4 sm:space-x-6 pl-14 sm:pl-0 sm:justify-end sm:mt-0">
          <button
            onClick={() => {
              localStorage.setItem("activeShop", url);
              router.push(`/dashboard/${slug}`);
            }}
            className="text-sm font-medium text-gray-400 transition-all duration-200 hover:text-gray-900"
          >
            Select Store
          </button>
        </div>
      </div>
    </div>
  );
}
