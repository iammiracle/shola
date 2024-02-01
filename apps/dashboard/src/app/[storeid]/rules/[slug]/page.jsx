/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useEffect, useState } from "react";
import Frame from "../../components/frame";
import { useParams } from "next/navigation";
import { useRulesStore } from "@/store/rules.store";
import CodeSnippet from "./codeSnippet";
import notification from "../../components/notification";

import TagProducts from "./tagProducts";
import { Head } from "next/head";

const MoreOnRule = (props) => {
  const { slug, storeid } = useParams();
  const getRuleById = useRulesStore((state) => state.getRuleById);

  const [rule, setRule] = React.useState(null);

  const fetchRule = () => {
    if (!slug) return;
    getRuleById(slug)
      .then((res) => {
        setRule(res?.data);
        setSelectedIds([]);
        setDeletedAllSelected(false);
      })
      .catch((error) => {
        setDeletedAllSelected(false);
        console.error(error);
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

  const getEmptyMessageBasedOnScope = () => {
    switch (scope.toUpperCase()) {
      case "PRODUCTS":
        return "No products found for this rule";
      case "CATEGORIES":
        return "No categories found for this rule";
      case "COLLECTIONS":
        return "No collections found for this rule";
      case "CART":
        return "No cart found for this rule";

      default:
        return "No products found for this rule";
    }
  };

  const [showSelectModal, setShowSelectModal] = useState(false);

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  const updateRule = useRulesStore((state) => state.updateRule);

  const [loading, setLoading] = useState(false);

  const addProductsAction = async () => {
    setLoading(true);
    const scopeWasChanged = rule?.scope.toUpperCase() !== scope.toUpperCase();
    const body = {
      items:
        selectedIds?.length > 0 ||
        (selectedIds?.length === 0 && deletedAllSelected)
          ? selectedIds
          : scopeWasChanged
          ? []
          : rule?.items,
      name,
      threshold,
      scope,
      objective,
    };
    updateRule(rule?.slug, body)
      .then((res) => {
        notification({
          status: "success",
          message: "Rule updated successfully",
        });
        fetchRule();
      })
      .catch((err) => {
        console.error(err);
        notification({
          status: "error",
          message: err?.messsage ?? "Something went wrong",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const [deletedAllSelected, setDeletedAllSelected] = useState(false);
  const removeFromSelected = (id) => {
    setSelectedIds(
      selectedIds.filter((item) => item.id.toString() !== id.toString())
    );
    if (selectedIds.length === 1) {
      setDeletedAllSelected(true);
    }
  };

  const [selectedIds, setSelectedIds] = useState([]);

  const [allItems, setItems] = useState([]);

  useEffect(() => {
    if (rule) {
      setItems(rule?.items);
    }
  }, [rule]);

  const [name, setName] = useState("");
  const [threshold, setThreshold] = useState("");

  useEffect(() => {
    if (rule) {
      setName(rule?.name);
      setThreshold(rule?.threshold);
    }
  }, [rule]);

  const validate = (evt) => {
    const theEvent = evt || window.event;
    let key = theEvent.keyCode || theEvent.which;
    key = String.fromCharCode(key);
    const regex = /[0-9]|\./;
    if (!regex.test(key)) {
      theEvent.returnValue = false;
      if (theEvent.preventDefault) theEvent.preventDefault();
    }
  };

  useEffect(() => {
    document.title = "Bargain / View Rule";

    return () => {
      document.title = "Bargain";
    };
  }, []);

  if (!isReady) return null;

  return (
    <Frame>
      <section className="py-12 bg-white">
        <div className="px-4 mx-auto sm:px-6 lg:px-8 xl:max-w-7xl">
          <div className="xl:max-w-7xl mx-auto">
            <div className="grid grid-cols-1 mt-8 lg:grid-cols-5 lg:items-start xl:grid-cols-6 gap-y-10 lg:gap-x-12 xl:gap-x-16 relative">
              <button
                type="button"
                onClick={() => addProductsAction()}
                disabled={
                  (selectedIds.length === 0 &&
                    !deletedAllSelected &&
                    rule?.name === name &&
                    rule?.threshold === threshold &&
                    rule?.scope === scope.toLowerCase() &&
                    rule?.objective === objective.toLowerCase()) ||
                  loading
                }
                className="inline-flex absolute right-0 -top-16 w-max items-center justify-center px-6 py-3 text-sm font-bold text-white transition-all duration-200 bg-gray-900 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:bg-gray-700"
              >
                Save Changes
              </button>

              <div className="lg:sticky lg:order-2 lg:top-6 lg:col-span-2">
                <div className="overflow-hidden rounded bg-gray-50">
                  <div className="px-4 py-6 sm:p-6 lg:p-8">
                    <div className="w-full flex items-center justify-between">
                      <h3 className="text-xl font-bold text-gray-900">
                        {scope.toUpperCase() === "COLLECTIONS"
                          ? "Collections"
                          : "Products"}
                      </h3>
                      {rule?.items && (
                        <span
                          role="button"
                          onClick={() => setShowSelectModal(true)}
                          className="bg-transparent text-indigo-500 underline border-0 outline-none w-max text-sm font-medium px-8 rounded-md"
                        >
                          Add{" "}
                          {scope.toUpperCase() === "COLLECTIONS"
                            ? "Collection(s)"
                            : "Product(s)"}
                        </span>
                      )}
                    </div>

                    <div className="flow-root mt-8">
                      <ul className="-my-7 divide-y divide-gray-200">
                        {allItems?.length > 0 &&
                          selectedIds?.length === 0 &&
                          !deletedAllSelected &&
                          allItems?.map((item) => (
                            <OneProduct
                              key={item.id}
                              {...item}
                              removeThis={() => {
                                if (selectedIds?.length === 0) {
                                  // this is first remove, we add all items to selectedIds except the one we are removing
                                  setSelectedIds(
                                    allItems?.filter(
                                      (x) =>
                                        x.id.toString() !== item.id.toString()
                                    )
                                  );
                                  if (allItems?.length === 1) {
                                    setDeletedAllSelected(true);
                                  }
                                }
                              }}
                              isCategory={scope.toUpperCase() === "COLLECTIONS"}
                            />
                          ))}
                        {selectedIds?.length > 0 &&
                          selectedIds?.map((item) => (
                            <OneProduct
                              key={item.id}
                              {...item}
                              removeThis={() => {
                                removeFromSelected(item.id);
                              }}
                              isCategory={scope.toUpperCase() === "COLLECTIONS"}
                            />
                          ))}
                        {rule?.items?.length === 0 &&
                          selectedIds?.length === 0 && (
                            <div className="flex py-7 flex-col">
                              <p className="text-gray-500 font-medium">
                                {getEmptyMessageBasedOnScope()}
                              </p>
                            </div>
                          )}
                      </ul>
                    </div>

                    <div className="hidden mt-5">
                      <div className="-my-5 divide-y divide-gray-200">
                        <div className="flex items-center justify-between py-5">
                          <p className="text-sm font-medium text-gray-600">
                            Subtotal
                          </p>
                          <p className="text-sm font-medium text-right text-gray-600">
                            $589
                          </p>
                        </div>

                        <div className="flex items-center justify-between py-5">
                          <p className="text-sm font-medium text-gray-600">
                            Tax
                          </p>
                          <p className="text-sm font-medium text-right text-gray-600">
                            $0
                          </p>
                        </div>

                        <div className="flex items-center justify-between py-5">
                          <p className="text-sm font-medium text-gray-600">
                            Shipping
                          </p>
                          <p className="text-sm font-medium text-right text-gray-600">
                            $10
                          </p>
                        </div>

                        <div className="flex items-center justify-between py-5">
                          <p className="text-sm font-bold text-gray-900">
                            Total
                          </p>
                          <p className="text-sm font-bold text-right text-gray-900">
                            $599
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-6 hidden">
                      <button
                        type="button"
                        className="inline-flex items-center justify-center w-full px-6 py-4 text-sm font-bold text-white transition-all duration-200 bg-gray-900 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:bg-gray-700"
                      >
                        Confirm payment
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-gray-200 lg:order-1 lg:col-span-3 xl:col-span-4">
                <div className="flow-root">
                  <div className="divide-y divide-gray-200 -my-[50px]">
                    <div className="py-7">
                      <div className="mt-6 space-y-4">
                        <div className="bg-white border-2 border-gray-900 rounded-md">
                          <div className="px-4 py-5 sm:p-6">
                            <div className="flex items-center">
                              <div>
                                <span className="hidden">
                                  <svg
                                    className="w-6 h-6 text-gray-300"
                                    viewBox="0 0 22 22"
                                    fill="none"
                                    stroke="currentColor"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <circle
                                      cx="11"
                                      cy="11"
                                      r="10.25"
                                      strokeWidth="1.5"
                                    />
                                  </svg>
                                </span>

                                <span>
                                  <svg
                                    className="w-6 h-6"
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
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                </span>
                              </div>

                              <div className="ml-4">
                                <p className="text-base font-bold text-gray-900">
                                  Basic Rule Settings
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 mt-5 sm:grid-cols-4 gap-x-6 gap-y-5 w-full">
                              <div className="col-span-2 sm:col-span-4">
                                <label
                                  for=""
                                  className="text-sm font-medium text-gray-600"
                                >
                                  The Rule Name
                                </label>
                                <div className="mt-2">
                                  <input
                                    type="text"
                                    name="name"
                                    id="name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="block w-full px-4 py-3 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                                  />
                                </div>
                              </div>

                              <div className="col-span-4 w-full">
                                <span className="text-sm font-medium text-gray-600">
                                  What shall we Bargain on?
                                </span>

                                <div className="mt-2 grid xl:grid-cols-3 grid-cols-1 gap-2 w-full">
                                  <label
                                    htmlFor={`radio-two-one`}
                                    className={`relative flex gap-4 items-center w-full rounded bg-white px-4 py-3 shadow transition-all duration-300 ease-in ${
                                      scope === "PRODUCTS"
                                        ? "border-[2px] border-[#134653]"
                                        : "shop-border"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      id={`radio-two-one`}
                                      name="scope"
                                      className="!hidden"
                                      checked={scope === "PRODUCTS"}
                                      onChange={() => {
                                        setScope("PRODUCTS");
                                        // check if current scope was collections and if we have items, we clear allItems
                                        if (
                                          rule?.scope.toUpperCase() ===
                                            "COLLECTIONS" &&
                                          rule?.items?.length > 0
                                        ) {
                                          setItems([]);
                                        }
                                        // if they are going back to saved scope, we set items to rule.items
                                        if (
                                          rule?.scope.toUpperCase() ===
                                            "PRODUCTS" &&
                                          rule?.items?.length > 0
                                        ) {
                                          setItems(rule?.items);
                                        }
                                      }}
                                    />

                                    <div className="pl-8 w-max text-sm">
                                      <span
                                        className={`flex-no-shrink absolute text-sm left-3 top-1/2 mr-2 inline-block h-6 w-6 -translate-y-1/2 rounded-full border-[2px] transition-all duration-300 ease-in ${
                                          scope === "PRODUCTS"
                                            ? "border-[#134653]"
                                            : "border-[#9CA3AF]"
                                        }`}
                                      ></span>
                                      Products
                                    </div>
                                  </label>

                                  <label
                                    htmlFor={`radio-two-two`}
                                    className={`relative flex gap-4 rounded items-center w-full bg-white px-4 py-3 shadow transition-all duration-300 ease-in ${
                                      scope === "COLLECTIONS"
                                        ? "border-[2px] border-[#134653]"
                                        : "shop-border"
                                    }`}
                                  >
                                    <input
                                      type="radio"
                                      id={`radio-two-two`}
                                      name="scope"
                                      className="!hidden"
                                      checked={scope === "COLLECTIONS"}
                                      onChange={() => {
                                        setScope("COLLECTIONS");
                                        // check if current scope was products and if we have items, we clear allItems
                                        if (
                                          rule?.scope.toUpperCase() ===
                                            "PRODUCTS" &&
                                          rule?.items?.length > 0
                                        ) {
                                          setItems([]);
                                        }
                                        // if they are going back to saved scope, we set items to rule.items
                                        if (
                                          rule?.scope.toUpperCase() ===
                                            "COLLECTIONS" &&
                                          rule?.items?.length > 0
                                        ) {
                                          setItems(rule?.items);
                                        }
                                      }}
                                    />

                                    <div className="pl-8 w-max text-sm">
                                      <span
                                        className={`flex-no-shrink absolute left-3 text-sm top-1/2 mr-2 inline-block h-6 w-6 -translate-y-1/2 rounded-full border-[2px] transition-all duration-300 ease-in ${
                                          scope === "COLLECTIONS"
                                            ? "border-[#134653]"
                                            : "border-[#9CA3AF]"
                                        }`}
                                      ></span>
                                      Product Collections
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

                    <div className="py-7">
                      <div className="mt-1 space-y-4">
                        <div className="bg-white border-2 border-gray-900 rounded-md">
                          <div className="px-4 py-5 sm:p-6">
                            <div className="flex items-center">
                              <div>
                                <span className="hidden">
                                  <svg
                                    className="w-6 h-6 text-gray-300"
                                    viewBox="0 0 22 22"
                                    fill="none"
                                    stroke="currentColor"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <circle
                                      cx="11"
                                      cy="11"
                                      r="10.25"
                                      strokeWidth="1.5"
                                    />
                                  </svg>
                                </span>

                                <span>
                                  <svg
                                    className="w-6 h-6"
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
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                </span>
                              </div>

                              <div className="ml-4">
                                <p className="text-base font-bold text-gray-900">
                                  Objectives
                                </p>
                                <p className="mt-1 text-sm font-medium text-gray-500">
                                  What do you intend to achieve with this rule.
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 mt-5 sm:grid-cols-4 gap-x-6 gap-y-5 w-full">
                              <div className="col-span-2 sm:col-span-4">
                                <label
                                  for=""
                                  className="text-sm font-medium text-gray-600"
                                >
                                  What is your Discount Threshold?
                                </label>
                                <div className="mt-2">
                                  <input
                                    type="number"
                                    name="threshold"
                                    id="threshold"
                                    value={threshold}
                                    onKeyPress={(e) => validate(e)}
                                    onChange={(e) => {
                                      setThreshold(e.target.value);
                                    }}
                                    className="block w-full px-4 py-3 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                                  />
                                </div>
                              </div>

                              <div className="col-span-4">
                                <span className="text-sm font-medium text-gray-600">
                                  What is your Primary Objective?
                                </span>
                                <div className="mt-2 grid xl:grid-cols-2 grid-cols-1 gap-2">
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
                                      disabled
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
                                      disabled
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

                    <div className="py-7 hidden">
                      {/* <h2 className="text-base font-bold text-gray-900">Payment</h2> */}

                      <div className="mt-1 space-y-4">
                        <div className="bg-white border-2 border-gray-900 rounded-md">
                          <div className="px-4 py-5 sm:p-6">
                            <div className="flex items-center">
                              <div>
                                <span className="hidden">
                                  <svg
                                    className="w-6 h-6 text-gray-300"
                                    viewBox="0 0 22 22"
                                    fill="none"
                                    stroke="currentColor"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <circle
                                      cx="11"
                                      cy="11"
                                      r="10.25"
                                      strokeWidth="1.5"
                                    />
                                  </svg>
                                </span>

                                <span>
                                  <svg
                                    className="w-6 h-6"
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
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                </span>
                              </div>

                              <div className="ml-4">
                                <p className="text-base font-bold text-gray-900">
                                  Credit Cards
                                </p>
                                <p className="mt-1 text-sm font-medium text-gray-500">
                                  Visa, Mastercard, American Amex
                                </p>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 mt-5 sm:grid-cols-4 gap-x-6 gap-y-5">
                              <div className="col-span-2 sm:col-span-4">
                                <label
                                  for=""
                                  className="text-sm font-medium text-gray-600"
                                >
                                  {" "}
                                  The Rule Name{" "}
                                </label>
                                <div className="mt-2">
                                  <input
                                    type="text"
                                    name=""
                                    id=""
                                    placeholder="XXXX XXXX XXXX XXXX"
                                    className="block w-full px-4 py-3 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                                  />
                                </div>
                              </div>

                              <div className="col-span-2">
                                <label
                                  for=""
                                  className="text-sm font-medium text-gray-600"
                                >
                                  {" "}
                                  Name on the card{" "}
                                </label>
                                <div className="mt-2">
                                  <input
                                    type="text"
                                    name=""
                                    id=""
                                    placeholder="ex: John Doe"
                                    className="block w-full px-4 py-3 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                                  />
                                </div>
                              </div>

                              <div>
                                <label
                                  for=""
                                  className="text-sm font-medium text-gray-600"
                                >
                                  {" "}
                                  Expiry date{" "}
                                </label>
                                <div className="mt-2">
                                  <input
                                    type="text"
                                    name=""
                                    id=""
                                    placeholder="MM/YYYY"
                                    className="block w-full px-4 py-3 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                                  />
                                </div>
                              </div>

                              <div>
                                <label
                                  for=""
                                  className="text-sm font-medium text-gray-600"
                                >
                                  {" "}
                                  CSV{" "}
                                </label>
                                <div className="mt-2">
                                  <input
                                    type="text"
                                    name=""
                                    id=""
                                    placeholder="XXX"
                                    className="block w-full px-4 py-3 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="hidden flex-col py-7">
                      <h3 className="text-xl font-bold text-gray-900">
                        Copy Snippet
                      </h3>
                      <p className="text-gray-400 text-sm font-medium">
                        Copy and paste below snippet where to render the Bargain
                        button
                      </p>
                      <code className="relative w-full mt-2 rounded-xl p-0 font-mono text-white">
                        <CodeSnippet
                          language="javascript"
                          code={getCopyText()}
                        />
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {showSelectModal && (
        <TagProducts
          rule={rule}
          handleModalClose={() => {
            setSelectedIds([]);
            setShowSelectModal(false);
          }}
          sendIds={(vals) => {
            setSelectedIds(vals);
            setShowSelectModal(false);
          }}
          alreadySelectedIds={selectedIds}
          scopeHasChanged={rule?.scope.toUpperCase() !== scope.toUpperCase()}
          scope={scope}
        />
      )}
    </Frame>
  );
};

export default MoreOnRule;

function OneProduct({
  name,
  price,
  id,
  url,
  removeThis,
  isCategory,
  objective,
}) {
  return (
    <li className="flex items-stretch justify-between space-x-5 py-7">
      <div className="flex-shrink-0">
        <img
          className="object-cover w-16 h-16 rounded-lg"
          src={isCategory ? "/shopify.svg" : url}
          alt=""
        />
      </div>

      <div className="flex flex-col justify-between flex-1 ml-5">
        <div className="flex-1">
          <p className="text-base font-bold text-gray-900">{name}</p>
          <p className="mt-1 text-sm font-medium text-gray-500 hidden">
            Golden
          </p>
        </div>
        {!isCategory && (
          <p className="mt-2 text-sm font-bold text-gray-900">${price}</p>
        )}
      </div>

      <div className="ml-auto">
        <button
          type="button"
          onClick={() => removeThis()}
          className="inline-flex p-2 -m-2 text-gray-400 transition-all duration-200 rounded focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:text-gray-900"
        >
          <svg
            className="w-5 h-5"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </li>
  );
}
