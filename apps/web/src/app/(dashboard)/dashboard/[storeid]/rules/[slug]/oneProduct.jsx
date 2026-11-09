/* eslint-disable @next/next/no-img-element */
import { useStoreStore } from "@/features/dashboard/store/store.store";
import React, { useEffect } from "react";

export default function OneProduct({
  product,
  addToList,
  removeFromList,
  existsInList,
  isVariant,
  selectedIds,
  isCategory,
}) {
  const [showvariants, setShowVariants] = React.useState(false);

  const storeDetails = useStoreStore((state) => state.storeDetails);

  const formatPrice = (price) => {
    // "money_format": "{{amount_no_decimals}} kr"  => 1000kr,
    // "money_format": "kr {{amount_no_decimals}}"  => kr1000

    const moneyFormat = storeDetails[0]?.money_format;
    const amount = price;
    let currency = "";
    let isMoneyFirst = false;

    const formatItems = moneyFormat.split("");
    if (formatItems[0].length > formatItems[1].length) {
      isMoneyFirst = true;
    }

    if (isMoneyFirst) {
      currency = moneyFormat.split(" ")[0];
    } else {
      currency = moneyFormat.split(" ")[1];
    }

    return isMoneyFirst ? `${currency}${amount}` : `${amount}${currency}`;
  };


  return (
    <label
      className={`flex items-stretch justify-between relative z-10 flex-col space-x-5 light-border rounded-md p-2 w-full ${
        isVariant ? "py-3" : "py-7"
      }`}
      htmlFor={`product-${product?.id}`}
    >
      <div className="flex items-stretch justify-between space-x-5 w-full">
        <div className="flex-shrink-0">
          <img
            className="object-cover w-16 h-16 rounded-lg"
            src={isCategory ? "/shopify.svg" : product?.image?.src}
            alt=""
          />
        </div>

        <div className="flex flex-col justify-between flex-1 ml-5">
          <div className="flex-1">
            <p className="text-sm font-bold text-gray-900">
              {product?.title?.length > 50
                ? product?.title?.slice(0, 50) + "..."
                : product?.title}
            </p>
            <p className="mt-1 text-sm font-medium text-gray-500 hidden">
              Golden
            </p>
          </div>
          <div className="mt-2 w-full">
            {product?.variants?.length === 1 && (
              <p className="text-sm font-bold text-gray-900">
                {formatPrice(product?.variants?.[0]?.price)}
              </p>
            )}
            {isVariant && (
              <p className="text-sm font-bold text-gray-900">
                {formatPrice(product?.price)}
              </p>
            )}
            {product?.variants?.length > 1 && (
              <button
                onClick={() => setShowVariants(!showvariants)}
                className="text-indigo-500 flex items-center text-sm gap-1"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`lucide lucide-chevron-down ${
                    showvariants ? "transform rotate-180" : ""
                  }`}
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
                Variants
              </button>
            )}
          </div>
        </div>

        {!(product?.variants?.length > 1) && (
          <div className="ml-auto">
            <input
              checked={existsInList}
              onChange={() => {
                if (existsInList) {
                  if (!isCategory) {
                    removeFromList(product?.variants?.[0]?.id);
                  } else {
                    removeFromList(product?.id);
                  }
                } else {
                  if (!isCategory) {
                    if (product?.variants) {
                      addToList({
                        ...product?.variants?.[0],
                        name: product?.title,
                        url: product?.image?.src,
                        id: product?.variants?.[0]?.id.toString(),
                        handle: product?.handle,
                        product_id: product?.id.toString(),
                        variant_id: product?.variants?.[0]?.id.toString(),
                      });
                    } else {
                      addToList({
                        ...product,
                        name: product?.title,
                        url: product?.image?.src,
                        id: product?.id.toString(),
                        handle: product?.handle,
                        product_id: product?.product_id?.toString(),
                        variant_id: product?.id.toString(),
                      });
                    }
                  } else {
                    addToList({
                      name: product?.title,
                      url: "",
                      id: product?.id.toString(),
                      price: 0,
                      handle: product?.handle,
                    });
                  }
                }
              }}
              type="checkbox"
              name={`product-${product?.id}`}
              id={`product-${product?.id}`}
              className="h-6 w-6 accent-[#104553] disabled:accent-slate-400"
            />
          </div>
        )}
      </div>

      {product?.variants?.length > 1 && showvariants && (
        <div className="flex flex-col gap-2 relative w-auto mt-4 h-auto">
          {product?.variants?.map((variant) => (
            <OneProduct
              key={variant?.id}
              product={{
                title: variant?.title,
                image: product?.image,
                price: variant?.price,
                id: variant?.id.toString(),
                handle: product?.handle,
                product_id: product?.id.toString(),
              }}
              isVariant
              addToList={() => {
                addToList({
                  ...variant,
                  name: variant?.title,
                  url: product?.image?.src,
                  id: variant?.id.toString(),
                  handle: product?.handle,
                  product_id: product?.id.toString(),
                  variant_id: variant?.id.toString(),
                });
              }}
              removeFromList={() => {
                removeFromList(variant?.id.toString());
              }}
              existsInList={
                selectedIds.filter(
                  (x) => x?.id.toString() === variant?.id.toString()
                ).length > 0
              }
              selectedVariantIds={() => {}}
            />
          ))}
        </div>
      )}
    </label>
  );
}
