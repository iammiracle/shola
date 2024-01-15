/* eslint-disable @next/next/no-img-element */
import React from "react";
import Link from "next/link";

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
    {
      id: 2,
      name: "Zapier",
      image:
        "https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/table-stacked/7/zapier-logo.png",
      description: "Lorem ipsum dolor sit amet, consectes.",
    },
    {
      id: 3,
      name: "Telegram",
      image:
        "https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/table-stacked/7/telegram-logo.png",
      description: "Lorem ipsum dolor sit amet.",
    },
    {
      id: 4,
      name: "Slack",
      image:
        "https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/table-stacked/7/slack-logo.png",
      description: "Lorem ipsum dolor sit amet, consectetur adipis.",
    },
    {
      id: 5,
      name: "Dropbox",
      image:
        "https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/table-stacked/7/dropbox-logo.png",
      description: "Lorem ipsum dolor sit amet adipis.",
    },
  ];

  const getLogo = (name) => {
    return apps.find((app) => app.name.toLowerCase() === name.toLowerCase())
      ?.image;
  };

  return (
    <section className="fixed inset-0 z-[200] flex h-screen w-screen items-center justify-center bg-black/50 backdrop:blur-md">
      <div className="py-12 bg-white sm:py-16 lg:py-20 rounded-md min-w-[600px] min-h-[400px]">
        {!isLoading && (
          <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <div className="sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-lg font-bold text-gray-900">
                    Welcome back, {firstName}
                  </p>
                  <p className="mt-1 text-sm font-medium text-gray-500">
                    Lorem ipsum dolor sit amet, consectetur adipis.
                  </p>
                </div>
              </div>

              <div className="flow-root mt-8">
                <div className="-my-5 divide-y divide-gray-200">
                  {storeDetails?.map((store) => (
                    <OneApp
                      key={store?.slug}
                      name={store?.name}
                      description={`Store Url: ${store?.url}`}
                      image={getLogo(store?.type)}
                      slug={store?.slug}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
        {isLoading && (
          <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8 flex justify-center items-center">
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
      </div>
    </section>
  );
}

function OneApp({ name, description, image, slug }) {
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
          <Link
            href={`/${slug}`}
            className="text-sm font-medium text-gray-400 transition-all duration-200 hover:text-gray-900"
          >
            Select Store
          </Link>
        </div>
      </div>
    </div>
  );
}
