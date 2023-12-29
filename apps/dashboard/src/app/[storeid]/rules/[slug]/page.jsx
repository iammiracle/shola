/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useEffect, useState } from "react";
import Frame from "../../components/frame";
import { useParams } from "next/navigation";
import { useRulesStore } from "@/store/rules.store";
import CodeSnippet from "./codeSnippet";
import notification from "../../components/notification";

const MoreOnRule = (props) => {
  const { slug, storeid } = useParams();
  const getRuleById = useRulesStore((state) => state.getRuleById);

  const [rule, setRule] = React.useState(null);

  const fetchRule = () => {
    getRuleById(slug)
      .then((res) => {
        console.log(res);
        setRule(res?.data);
      })
      .catch((error) => {
        console.log(error);
        notification({
          message: error?.message ?? "Error fetching rule. Please try again.",
          status: "error",
        });
      });
  };

  useEffect(() => {
    if (slug) {
      fetchRule();
    }
  }, [slug]);

  const [scope, setScope] = useState("");
  const [objective, setObjective] = useState("");

  useEffect(() => {
    if (rule) {
      setScope(rule?.scope.toUpperCase());
      setObjective(rule?.objective.toUpperCase());
    }
  }, [rule]);

  const getCopyText = () => {
    return `<div id="bargain-widget">
        <script>
            (function (w, d, s, o, f, js, fjs) {
                w[o] = w[o] || function () { (w[o].q = w[o].q || []).push(arguments) };
                js = d.createElement(s), fjs = d.getElementsByTagName(s)[0];
                js.id = o; js.src = f; js.async = 1; fjs.parentNode.insertBefore(js, fjs);
            }(window, document, 'script', '_bargainInit', 'https://bargain-widget-d6a7fad478ab.herokuapp.com/bargain-widget.js'));
            _bargainInit('init', { ruleSlug: "${slug}", storeSlug: "${storeid}", element: document.getElementById('bargain-widget') });
        </script>
    </div>`;
  };

  const [hasCopied, setHasCopied] = useState(false);

  const copySnippet = () => {
    navigator.clipboard.writeText(getCopyText());
    setHasCopied(true);
  };

  return (
    <Frame>
      <section class="py-12 bg-white">
        <div class="px-4 mx-auto sm:px-6 lg:px-8 max-w-7xl">
          <div class="max-w-7xl mx-auto">
            <div class="grid grid-cols-1 mt-8 lg:grid-cols-5 lg:items-start xl:grid-cols-6 gap-y-10 lg:gap-x-12 xl:gap-x-16">
              <div class="lg:sticky lg:order-2 lg:top-6 lg:col-span-2">
                <div class="overflow-hidden rounded bg-gray-50">
                  <div class="px-4 py-6 sm:p-6 lg:p-8">
                    <h3 class="text-xl font-bold text-gray-900">
                      Order details
                    </h3>

                    <div class="flow-root mt-8">
                      <ul class="divide-y divide-gray-200 -my-7">
                        <li class="flex items-stretch justify-between space-x-5 py-7">
                          <div class="flex-shrink-0">
                            <img
                              class="object-cover w-16 h-16 rounded-lg"
                              src="https://cdn.rareblocks.xyz/collection/clarity-ecommerce/images/checkout/1/product-1.png"
                              alt=""
                            />
                          </div>

                          <div class="flex flex-col justify-between flex-1 ml-5">
                            <div class="flex-1">
                              <p class="text-base font-bold text-gray-900">
                                Apple Watch Series 7
                              </p>
                              <p class="mt-1 text-sm font-medium text-gray-500">
                                Golden
                              </p>
                            </div>
                            <p class="mt-2 text-sm font-bold text-gray-900">
                              $359
                            </p>
                          </div>

                          <div class="ml-auto">
                            <button
                              type="button"
                              class="inline-flex p-2 -m-2 text-gray-400 transition-all duration-200 rounded focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:text-gray-900"
                            >
                              <svg
                                class="w-5 h-5"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  stroke-width="2"
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                            </button>
                          </div>
                        </li>

                        <li class="flex items-stretch justify-between space-x-5 py-7">
                          <div class="flex-shrink-0">
                            <img
                              class="object-cover w-16 h-16 rounded-lg"
                              src="https://cdn.rareblocks.xyz/collection/clarity-ecommerce/images/checkout/1/product-2.png"
                              alt=""
                            />
                          </div>

                          <div class="flex flex-col justify-between flex-1 ml-5">
                            <div class="flex-1">
                              <p class="text-base font-bold text-gray-900">
                                Beylob 90 Speaker
                              </p>
                              <p class="mt-1 text-sm font-medium text-gray-500">
                                Space Gray
                              </p>
                            </div>
                            <p class="mt-2 text-sm font-bold text-gray-900">
                              $49
                            </p>
                          </div>

                          <div class="ml-auto">
                            <button
                              type="button"
                              class="inline-flex p-2 -m-2 text-gray-400 transition-all duration-200 rounded focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:text-gray-900"
                            >
                              <svg
                                class="w-5 h-5"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  stroke-width="2"
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                            </button>
                          </div>
                        </li>
                      </ul>
                    </div>

                    <hr class="mt-6 border-gray-200" />

                    <div class="flow-root mt-5">
                      <div class="-my-5 divide-y divide-gray-200">
                        <div class="flex items-center justify-between py-5">
                          <p class="text-sm font-medium text-gray-600">
                            Subtotal
                          </p>
                          <p class="text-sm font-medium text-right text-gray-600">
                            $589
                          </p>
                        </div>

                        <div class="flex items-center justify-between py-5">
                          <p class="text-sm font-medium text-gray-600">Tax</p>
                          <p class="text-sm font-medium text-right text-gray-600">
                            $0
                          </p>
                        </div>

                        <div class="flex items-center justify-between py-5">
                          <p class="text-sm font-medium text-gray-600">
                            Shipping
                          </p>
                          <p class="text-sm font-medium text-right text-gray-600">
                            $10
                          </p>
                        </div>

                        <div class="flex items-center justify-between py-5">
                          <p class="text-sm font-bold text-gray-900">Total</p>
                          <p class="text-sm font-bold text-right text-gray-900">
                            $599
                          </p>
                        </div>
                      </div>
                    </div>

                    <div class="mt-6">
                      <button
                        type="button"
                        class="inline-flex items-center justify-center w-full px-6 py-4 text-sm font-bold text-white transition-all duration-200 bg-gray-900 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:bg-gray-700"
                      >
                        Confirm payment
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col mt-8">
                  <h3 class="text-xl font-bold text-gray-900">Copy Snippet</h3>
                  <p className="text-gray-400 text-sm font-medium">
                    Copy and paste below snippet where to render the Bargain
                    button
                  </p>
                  <code className="relative w-full mt-2 rounded-xl p-0 font-mono text-white">
                    <CodeSnippet language="javascript" code={getCopyText()} />
                    <span
                      onClick={() => copySnippet()}
                      className="absolute top-4 right-4 flex w-max cursor-pointer gap-2 self-end rounded bg-gray-400 px-4 py-2 text-base font-semibold text-white transition-all duration-200 ease-in"
                    >
                      {hasCopied ? (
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
                          className="lucide lucide-copy-check text-white"
                        >
                          <path d="m12 15 2 2 4-4" />
                          <rect
                            width="14"
                            height="14"
                            x="8"
                            y="8"
                            rx="2"
                            ry="2"
                          />
                          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                        </svg>
                      ) : (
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
                          className="lucide lucide-copy text-white"
                        >
                          <rect
                            width="14"
                            height="14"
                            x="8"
                            y="8"
                            rx="2"
                            ry="2"
                          />
                          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                        </svg>
                      )}
                      {hasCopied ? "Copied!" : "Copy"}
                    </span>
                  </code>
                </div>
              </div>

              <div class="border-gray-200 lg:order-1 lg:col-span-3 xl:col-span-4">
                <div class="flow-root">
                  <div class="divide-y divide-gray-200 -my-[50px]">
                    <div class="py-7">
                      <div class="mt-6 space-y-4">
                        <div class="bg-white border-2 border-gray-900 rounded-md">
                          <div class="px-4 py-5 sm:p-6">
                            <div class="flex items-center">
                              <div>
                                <span class="hidden">
                                  <svg
                                    class="w-6 h-6 text-gray-300"
                                    viewBox="0 0 22 22"
                                    fill="none"
                                    stroke="currentColor"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <circle
                                      cx="11"
                                      cy="11"
                                      r="10.25"
                                      stroke-width="1.5"
                                    />
                                  </svg>
                                </span>

                                <span>
                                  <svg
                                    class="w-6 h-6"
                                    viewBox="0 0 22 22"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <circle
                                      cx="11"
                                      cy="11"
                                      r="11"
                                      fill="#18181B"
                                    />
                                    <path
                                      d="M6.91699 11.5833L9.25033 13.9166L15.0837 8.08331"
                                      stroke="white"
                                      stroke-width="2"
                                      stroke-linecap="round"
                                      stroke-linejoin="round"
                                    />
                                  </svg>
                                </span>
                              </div>

                              <div class="ml-4">
                                <p class="text-base font-bold text-gray-900">
                                  Credit Card
                                </p>
                                <p class="mt-1 text-sm font-medium text-gray-500">
                                  Visa, Mastercard, American Amex
                                </p>
                              </div>
                            </div>

                            <div class="grid grid-cols-2 mt-5 sm:grid-cols-4 gap-x-6 gap-y-5 w-full">
                              <div class="col-span-2 sm:col-span-4">
                                <label
                                  for=""
                                  class="text-sm font-medium text-gray-600"
                                >
                                  The Rule Name
                                </label>
                                <div class="mt-2">
                                  <input
                                    type="text"
                                    name="name"
                                    id="name"
                                    value={rule?.name ?? ""}
                                    class="block w-full px-4 py-3 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                                  />
                                </div>
                              </div>

                              <div class="col-span-4 w-full">
                                <span class="text-sm font-medium text-gray-600">
                                  What shall we Bargain on?
                                </span>

                                <div className="mt-2 grid grid-cols-3 gap-2 w-full">
                                  <label
                                    htmlFor={`radio-two-one`}
                                    className={`relative flex gap-4 items-center w-full rounded bg-white px-4 py-3 shadow transition-all duration-300 ease-in ${
                                      scope === "SINGLE_PRODUCT"
                                        ? "border-[2px] border-[#134653]"
                                        : "shop-border"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      id={`radio-two-one`}
                                      name="scope"
                                      className="!hidden"
                                      checked={scope === "SINGLE_PRODUCT"}
                                      onChange={() => {
                                        setScope("SINGLE_PRODUCT");
                                      }}
                                    />

                                    <div className="pl-8 w-max text-sm">
                                      <span
                                        className={`flex-no-shrink absolute text-sm left-3 top-1/2 mr-2 inline-block h-6 w-6 -translate-y-1/2 rounded-full border-[2px] transition-all duration-300 ease-in ${
                                          scope === "SINGLE_PRODUCT"
                                            ? "border-[#134653]"
                                            : "border-[#9CA3AF]"
                                        }`}
                                      ></span>
                                      Individual Products
                                    </div>
                                  </label>
                                  <label
                                    htmlFor={`radio-two-two`}
                                    className={`relative flex gap-4 rounded items-center w-full bg-white px-4 py-3 shadow transition-all duration-300 ease-in ${
                                      scope === "CATEGORIES"
                                        ? "border-[2px] border-[#134653]"
                                        : "shop-border"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      id={`radio-two-two`}
                                      name="scope"
                                      className="!hidden"
                                      checked={scope === "CATEGORIES"}
                                      onChange={() => {
                                        setScope("CATEGORIES");
                                      }}
                                    />

                                    <div className="pl-8 w-max text-sm">
                                      <span
                                        className={`flex-no-shrink absolute left-3 text-sm top-1/2 mr-2 inline-block h-6 w-6 -translate-y-1/2 rounded-full border-[2px] transition-all duration-300 ease-in ${
                                          scope === "CATEGORIES"
                                            ? "border-[#134653]"
                                            : "border-[#9CA3AF]"
                                        }`}
                                      ></span>
                                      Product Categories
                                    </div>
                                  </label>

                                  <label
                                    htmlFor={`radio-two-three`}
                                    className={`relative flex gap-4 w-full rounded items-center bg-white px-4 py-3 shadow transition-all duration-300 ease-in ${
                                      scope === "CART"
                                        ? "border-[2px] border-[#134653]"
                                        : "shop-border"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      id={`radio-two-three`}
                                      name="scope"
                                      className="!hidden"
                                      checked={scope === "CART"}
                                      onChange={() => {
                                        setScope("CART");
                                      }}
                                    />

                                    <div className="pl-8 w-max text-sm">
                                      <span
                                        className={`flex-no-shrink absolute left-3 text-sm top-1/2 mr-2 inline-block h-6 w-6 -translate-y-1/2 rounded-full border-[2px] transition-all duration-300 ease-in ${
                                          scope === "CART"
                                            ? "border-[#134653]"
                                            : "border-[#9CA3AF]"
                                        }`}
                                      ></span>
                                      Cart
                                    </div>
                                  </label>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="py-7">
                      <div class="mt-1 space-y-4">
                        <div class="bg-white border-2 border-gray-900 rounded-md">
                          <div class="px-4 py-5 sm:p-6">
                            <div class="flex items-center">
                              <div>
                                <span class="hidden">
                                  <svg
                                    class="w-6 h-6 text-gray-300"
                                    viewBox="0 0 22 22"
                                    fill="none"
                                    stroke="currentColor"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <circle
                                      cx="11"
                                      cy="11"
                                      r="10.25"
                                      stroke-width="1.5"
                                    />
                                  </svg>
                                </span>

                                <span>
                                  <svg
                                    class="w-6 h-6"
                                    viewBox="0 0 22 22"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <circle
                                      cx="11"
                                      cy="11"
                                      r="11"
                                      fill="#18181B"
                                    />
                                    <path
                                      d="M6.91699 11.5833L9.25033 13.9166L15.0837 8.08331"
                                      stroke="white"
                                      stroke-width="2"
                                      stroke-linecap="round"
                                      stroke-linejoin="round"
                                    />
                                  </svg>
                                </span>
                              </div>

                              <div class="ml-4">
                                <p class="text-base font-bold text-gray-900">
                                  Objectives
                                </p>
                                <p class="mt-1 text-sm font-medium text-gray-500">
                                  Visa, Mastercard, American Amex
                                </p>
                              </div>
                            </div>

                            <div class="grid grid-cols-2 mt-5 sm:grid-cols-4 gap-x-6 gap-y-5 w-full">
                              <div class="col-span-2 sm:col-span-4">
                                <label
                                  for=""
                                  class="text-sm font-medium text-gray-600"
                                >
                                  What is your Discount Threshold?
                                </label>
                                <div class="mt-2">
                                  <input
                                    type="number"
                                    name="threshold"
                                    id="threshold"
                                    value={rule?.threshold ?? ""}
                                    class="block w-full px-4 py-3 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                                  />
                                </div>
                              </div>

                              <div class="col-span-4">
                                <span class="text-sm font-medium text-gray-600">
                                  What is your Primary Objective?
                                </span>
                                <div className="mt-2 grid grid-cols-2 gap-2">
                                  <label
                                    htmlFor={`radio-one-one`}
                                    className={`relative flex gap-4 rounded items-center bg-white px-4 py-3 shadow transition-all duration-300 ease-in ${
                                      objective === "INCREASE_CONVERSION"
                                        ? "border-[2px] border-[#134653]"
                                        : "shop-border"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      id={`radio-one-one`}
                                      name="objective"
                                      className="!hidden"
                                      checked={
                                        objective === "INCREASE_CONVERSION"
                                      }
                                      onChange={() => {
                                        setObjective("INCREASE_CONVERSION");
                                      }}
                                    />

                                    <div className="pl-8 w-max text-sm">
                                      <span
                                        className={`flex-no-shrink absolute left-3 top-1/2 mr-2 inline-block h-6 w-6 -translate-y-1/2 rounded-full border-[2px] transition-all duration-300 ease-in ${
                                          objective === "INCREASE_CONVERSION"
                                            ? "border-[#134653]"
                                            : "border-[#9CA3AF]"
                                        }`}
                                      ></span>
                                      Increase Conversion
                                    </div>
                                  </label>
                                  <label
                                    htmlFor={`radio-one-two`}
                                    className={`relative flex gap-4 rounded items-center bg-white px-4 py-3 shadow transition-all duration-300 ease-in ${
                                      objective === "INCREASE_SALES"
                                        ? "border-[2px] border-[#134653]"
                                        : "shop-border"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      id={`radio-one-two`}
                                      name="objective"
                                      className="!hidden"
                                      checked={objective === "INCREASE_SALES"}
                                      onChange={() => {
                                        setObjective("INCREASE_SALES");
                                      }}
                                    />

                                    <div className="pl-8 w-max text-sm">
                                      <span
                                        className={`flex-no-shrink absolute left-3 top-1/2 mr-2 inline-block h-6 w-6 -translate-y-1/2 rounded-full border-[2px] transition-all duration-300 ease-in ${
                                          objective === "INCREASE_SALES"
                                            ? "border-[#134653]"
                                            : "border-[#9CA3AF]"
                                        }`}
                                      ></span>
                                      Generate More Sales
                                    </div>
                                  </label>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="py-7 hidden">
                      {/* <h2 class="text-base font-bold text-gray-900">Payment</h2> */}

                      <div class="mt-1 space-y-4">
                        <div class="bg-white border-2 border-gray-900 rounded-md">
                          <div class="px-4 py-5 sm:p-6">
                            <div class="flex items-center">
                              <div>
                                <span class="hidden">
                                  <svg
                                    class="w-6 h-6 text-gray-300"
                                    viewBox="0 0 22 22"
                                    fill="none"
                                    stroke="currentColor"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <circle
                                      cx="11"
                                      cy="11"
                                      r="10.25"
                                      stroke-width="1.5"
                                    />
                                  </svg>
                                </span>

                                <span>
                                  <svg
                                    class="w-6 h-6"
                                    viewBox="0 0 22 22"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <circle
                                      cx="11"
                                      cy="11"
                                      r="11"
                                      fill="#18181B"
                                    />
                                    <path
                                      d="M6.91699 11.5833L9.25033 13.9166L15.0837 8.08331"
                                      stroke="white"
                                      stroke-width="2"
                                      stroke-linecap="round"
                                      stroke-linejoin="round"
                                    />
                                  </svg>
                                </span>
                              </div>

                              <div class="ml-4">
                                <p class="text-base font-bold text-gray-900">
                                  Credit Cards
                                </p>
                                <p class="mt-1 text-sm font-medium text-gray-500">
                                  Visa, Mastercard, American Amex
                                </p>
                              </div>
                            </div>

                            <div class="grid grid-cols-2 mt-5 sm:grid-cols-4 gap-x-6 gap-y-5">
                              <div class="col-span-2 sm:col-span-4">
                                <label
                                  for=""
                                  class="text-sm font-medium text-gray-600"
                                >
                                  {" "}
                                  The Rule Name{" "}
                                </label>
                                <div class="mt-2">
                                  <input
                                    type="text"
                                    name=""
                                    id=""
                                    placeholder="XXXX XXXX XXXX XXXX"
                                    class="block w-full px-4 py-3 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                                  />
                                </div>
                              </div>

                              <div class="col-span-2">
                                <label
                                  for=""
                                  class="text-sm font-medium text-gray-600"
                                >
                                  {" "}
                                  Name on the card{" "}
                                </label>
                                <div class="mt-2">
                                  <input
                                    type="text"
                                    name=""
                                    id=""
                                    placeholder="ex: John Doe"
                                    class="block w-full px-4 py-3 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                                  />
                                </div>
                              </div>

                              <div>
                                <label
                                  for=""
                                  class="text-sm font-medium text-gray-600"
                                >
                                  {" "}
                                  Expiry date{" "}
                                </label>
                                <div class="mt-2">
                                  <input
                                    type="text"
                                    name=""
                                    id=""
                                    placeholder="MM/YYYY"
                                    class="block w-full px-4 py-3 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                                  />
                                </div>
                              </div>

                              <div>
                                <label
                                  for=""
                                  class="text-sm font-medium text-gray-600"
                                >
                                  {" "}
                                  CSV{" "}
                                </label>
                                <div class="mt-2">
                                  <input
                                    type="text"
                                    name=""
                                    id=""
                                    placeholder="XXX"
                                    class="block w-full px-4 py-3 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Frame>
  );
};

export default MoreOnRule;
