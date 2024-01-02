/* eslint-disable @next/next/no-img-element */
import React, { useEffect } from "react";

export default function OneProduct({
  product,
  addToList,
  removeFromList,
  existsInList,
  isVariant,
  selectedVariantIds,
}) {
  const [showvariants, setShowVariants] = React.useState(false);

  const [selectedVariants, setSelectedVariants] = React.useState([]);

  useEffect(() => {
    selectedVariantIds(selectedVariants);
  }, [selectedVariants]);

  return (
    <label
      class={`flex items-stretch justify-between relative z-10 flex-col space-x-5 light-border rounded-md p-2 w-full ${
        isVariant ? "py-3" : "py-7"
      }`}
      htmlFor={`product-${product?.id}`}
    >
      <div className="flex items-stretch justify-between space-x-5 w-full">
        <div class="flex-shrink-0">
          <img
            class="object-cover w-16 h-16 rounded-lg"
            src={product?.image?.src}
            alt=""
          />
        </div>

        <div class="flex flex-col justify-between flex-1 ml-5">
          <div class="flex-1">
            <p class="text-sm font-bold text-gray-900">
              {product?.title?.length > 50
                ? product?.title?.slice(0, 50) + "..."
                : product?.title}
            </p>
            <p class="mt-1 text-sm font-medium text-gray-500 hidden">Golden</p>
          </div>
          <div className="mt-2 w-full">
            {product?.variants?.length === 1 && (
              <p class="text-sm font-bold text-gray-900">
                ${product?.variants?.[0]?.price}
              </p>
            )}
            {isVariant && (
              <p class="text-sm font-bold text-gray-900">${product?.price}</p>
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
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  class={`lucide lucide-chevron-down ${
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
          <div class="ml-auto">
            <input
              checked={existsInList}
              onChange={() => {
                if (existsInList) {
                  // if is variant, remove from list, if not variant and has variants, removeAll(), if not variant and no variants, remove from list
                  if (isVariant) {
                    removeFromList(product?.variants?.[0]?.id);
                  } else if (product?.variants?.length > 1) {
                    removeFromList(product?.variants?.[0]?.id);
                  } else {
                    removeFromList(product?.variants?.[0]?.id);
                  }
                } else {
                  // if is variant, add to list, if not variant and has variants, addToAll(), if not variant and no variants, add to list
                  if (isVariant) {
                    addToList(product?.variants?.[0]);
                  } else if (product?.variants?.length > 1) {
                    addToList(product?.variants?.[0]);
                    //
                  } else {
                    addToList(product?.variants?.[0]);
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
                id: variant?.id,
              }}
              isVariant
              addToList={() => {
                setSelectedVariants([
                  ...selectedVariants,
                  {
                    ...variant,
                    name: variant?.title,
                    url: product?.image?.src,
                  },
                ]);
              }}
              removeFromList={() => {
                setSelectedVariants(
                  selectedVariants.filter((x) => x.id !== variant?.id)
                );
              }}
              existsInList={
                selectedVariants.filter((x) => x?.id === variant?.id).length > 0
              }
              selectedVariantIds={() => {}}
            />
          ))}
        </div>
      )}
    </label>
  );
}
