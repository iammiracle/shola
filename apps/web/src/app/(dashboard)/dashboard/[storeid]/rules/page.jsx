/* eslint-disable @next/next/no-img-element */
"use client";
import Image from "next/image";
import React, { use, useEffect, useState } from "react";
import Frame from "@/features/dashboard/components/frame";
import QuickCreateModal from "./component/quick.create.modal";
import { useStoreStore } from "@/features/dashboard/store/store.store";
import { useParams, useRouter } from "next/navigation";
import { useRulesStore } from "@/features/dashboard/store/rules.store";
import notification from "@/features/dashboard/components/notification";
import Link from "next/link";
import { useAuthStore } from "@/features/dashboard/store/auth.store";
import { Head } from "next/head";

const Rules = (props) => {
  const [showQuickCreateModal, setShowQuickCreateModal] = useState(false);

  const handleQuickCreateModal = () => {
    setShowQuickCreateModal(!showQuickCreateModal);
  };

  const user_data = useAuthStore((state) => state.user_data);
  const storeDetails = useStoreStore((state) => state.storeDetails);
  const storeRules = useRulesStore((state) => state.storeRules);
  const getRules = useRulesStore((state) => state.getRules);

  const [hasNoRules, setHasNoRules] = useState(false);

  const [loading, setLoading] = useState(false);

  const fetchRules = () => {
    setLoading(true);
    getRules()
      .then((res) => {
        if (res?.data?.length === 0) {
          setHasNoRules(true);
        } else {
          setHasNoRules(false);
        }
      })
      .catch((error) => {
        console.error(error);
        notification({
          message: error?.message ?? "Error fetching rules. Please try again.",
          status: "error",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchRules();
  }, []);

  const { storeid } = useParams();
  const router = useRouter();

  useEffect(() => {
    if (storeDetails && storeid && storeDetails[0]) {
      // compare storeid with storeDetails[0].slug. if not equal, we redirect to /storeDetails[0].slug
      if (storeid !== storeDetails[0]?.slug) {
        router.replace(`/dashboard/${storeDetails[0]?.slug}`);
      }
    }
  }, [storeid, storeDetails]);

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    document.title = "Bargain / Rules";
    return () => {
      document.title = "Bargain";
    };
  }, []);

  const [showDeleteModal, setShowDeleteModal] = React.useState(false);
  const [deleteId, setDeleteId] = React.useState(null);

  useEffect(() => {
    setIsReady(true);
  }, []);

  if (!isReady) return null;

  return (
    <Frame>
      <section className="py-12 sm:py-16 lg:py-10">
        <div className="px-4 m-auto sm:px-6 lg:px-8 max-w-7xl">
          <div className="max-w-1xl mx-auto">
            <div className="py-0">
              <div className="px-4 mx-auto sm:px-6 lg:px-0 max-w-7xl">
                <div className="flex items-center justify-between">
                  <p className="text-lg font-bold text-gray-900">
                    Bargin Rules
                  </p>

                  <button
                    onClick={handleQuickCreateModal}
                    type="button"
                    className="inline-flex items-center justify-center px-5 py-2.5 text-sm leading-4 rounded-md border border-transparent transition-all duration-200 text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 bg-indigo-600 hover:bg-indigo-500 font-semibold"
                  >
                    <svg
                      className="w-5 h-5 mr-2 -ml-1"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                      />
                    </svg>
                    Quick Create
                  </button>
                </div>
              </div>
            </div>

            <ul className="mt-10 space-y-5 sm:space-y-6 lg:space-y-8">
              {storeRules?.map((rule) => (
                <OneRule
                  key={rule.id}
                  {...rule}
                  refresh={() => fetchRules()}
                  deleteMe={() => {
                    setDeleteId(rule.slug);
                    setShowDeleteModal(true);
                  }}
                />
              ))}
              {storeRules?.length === 0 && hasNoRules && (
                <div className="flex items-center justify-center mt-32">
                  <p className="text-base font-bold text-gray-600">
                    No rules yet. Click Quick Create to get started.
                  </p>
                </div>
              )}
              {loading && storeRules?.length === 0 && (
                <>
                  <ShimmerRule />
                  <ShimmerRule />
                  <ShimmerRule />
                  <ShimmerRule />
                </>
              )}
            </ul>
          </div>
        </div>
      </section>

      {showQuickCreateModal && (
        <QuickCreateModal
          handleQuickCreateModal={() => {
            fetchRules();
            handleQuickCreateModal();
          }}
        />
      )}

      {showDeleteModal && deleteId && (
        <DeleteConfirmModal
          id={deleteId}
          setShowConfirmModal={(val) => {
            if (val) {
              fetchRules();
            }
            setShowDeleteModal(false);
          }}
        />
      )}
    </Frame>
  );
};

export default Rules;

function OneRule({
  name,
  scope,
  slug,
  threshold,
  items,
  id,
  objective,
  active,
  refresh,
  deleteMe,
}) {
  const getNameFromScope = (scope) => {
    switch (scope) {
      case "all_products":
        return "All Products";
      case "products":
        return "Multiple Products";
      case "collections":
        return "Collections";
      case "categories":
        return "Categories";
      case "cart":
        return "Cart";

      default:
        break;
    }
  };

  const updateRule = useRulesStore((state) => state.updateRule);

  const getTextFromObjective = (objective) => {
    switch (objective) {
      case "INCREASE_CONVERSION":
        return "Increase Conversion";
      case "INCREASE_SALES":
        return "Increase Sales";

      default:
        return "";
    }
  };

  const { storeid } = useParams();

  const [isLoading, setIsLoading] = useState(false);

  const toggleActive = async (val) => {
    setIsLoading(true);
    const body = {
      active: val,
    };
    updateRule(slug, body)
      .then((res) => {
        notification({
          status: "success",
          message: "Rule updated successfully",
        });
        setIsActive(val);
        refresh();
      })
      .catch((err) => {
        setIsActive(!val);
        notification({
          status: "error",
          message: err?.messsage ?? "Something went wrong",
        });
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  const [isActive, setIsActive] = useState(active);

  useEffect(() => {
    setIsActive(active);
  }, [active]);

  return (
    <li className="overflow-hidden border border-gray-200 divide-y divide-gray-200">
      <div className="bg-gray-50 w-full">
        <div className="px-4 py-4 sm:px-6 w-full">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-4 sm:gap-x-20">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-3">
                Rule Name
              </p>
              <p className="mt-0.5 text-sm font-bold text-gray-900">{name}</p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500 mb-3">Type</p>
              <p className="mt-0.5 text-sm font-bold text-gray-900">
                {getNameFromScope(scope)}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500 mb-3">Truce</p>
              <p className="mt-0.5 text-sm font-bold text-gray-900">
                {threshold}%
              </p>
            </div>
            <label
              htmlFor={`${id}toggle`}
              className="flex cursor-pointer items-center justify-end"
              title="Toggle Active"
            >
              <div className="relative">
                <input
                  type="checkbox"
                  id={`${id}toggle`}
                  name={`${id}toggle`}
                  className={`peer sr-only ${
                    isLoading ? "opacity-50" : "opacity-100"
                  }`}
                  checked={isActive}
                  disabled={isLoading}
                  onChange={(e) => {
                    toggleActive(e.target.checked);
                  }}
                />
                <div
                  className={`block h-8 w-14 rounded-full bg-gray-400 transition-all duration-200 ease-in peer-checked:bg-indigo-600 ${
                    isLoading ? "opacity-50" : "opacity-100"
                  }`}
                ></div>
                <div className="dot absolute left-1 top-1 h-6 w-6 rounded-full bg-gray-50 transition"></div>
              </div>
            </label>
          </div>
        </div>
      </div>

      <div className="bg-white">
        <div className="px-4 py-5 sm:p-6">
          <div className="flow-root">
            <ul className="divide-y divide-gray-200 -my-7">
              <li className="py-6">
                <div className="sm:flex sm:items-center sm:justify-between sm:space-x-5">
                  <div className="flex items-center flex-1">
                    <div className="flex-shrink-0">
                      <img
                        className="object-cover w-16 h-16 rounded"
                        src="https://cdn.rareblocks.xyz/collection/clarity-ecommerce/images/order-details/2/logo-1.png"
                        alt=""
                      />
                    </div>

                    <div className="ml-5">
                      <p className="text-base font-bold leading-tight text-gray-900">
                        {getTextFromObjective(objective.toUpperCase())}
                      </p>
                      <div className="flex items-center mt-1.5 space-x-3 lg:space-x-4">
                        <p className="text-xs font-medium text-gray-500 sm:text-sm">
                          {getNameFromScope(scope)}
                        </p>
                        {/* <span className="text-xs text-gray-200 sm:text-sm"> | </span>
                                                                    <p className="text-xs font-medium text-red-500 sm:text-sm">Expires 17/03/22</p> */}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 ml-auto sm:mt-0 flex gap-8">
                    <button
                      onClick={() => deleteMe()}
                      className="
                                                                    inline-flex
                                                                    items-center
                                                                    justify-center
                                                                    px-8
                                                                    py-2.5
                                                                    text-sm
                                                                    font-bold
                                                                    text-red-500
                                                                    transition-all
                                                                    duration-200
                                                                    bg-white
                                                                    border border-red-500
                                                                    rounded-md
                                                                    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500
                                                                    hover:bg-gray-100
                                                                "
                    >
                      Delete
                    </button>
                    <Link
                      href={`/dashboard/${storeid}/rules/${slug}`}
                      className="
                                                                    inline-flex
                                                                    items-center
                                                                    justify-center
                                                                    px-8
                                                                    py-2.5
                                                                    text-sm
                                                                    font-bold
                                                                    text-gray-900
                                                                    transition-all
                                                                    duration-200
                                                                    bg-white
                                                                    border border-gray-300
                                                                    rounded-md
                                                                    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500
                                                                    hover:bg-gray-100
                                                                "
                    >
                      View
                    </Link>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </li>
  );
}

function ShimmerRule() {
  return (
    <li className="border border-gray-200 divide-y divide-gray-200">
      <div className="bg-gray-50 w-full">
        <div className="px-4 py-4 sm:px-6 w-full">
          <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-4 sm:gap-x-20">
            <div className="w-[70px] h-[30px] rounded-md bg-gray-300 animate-pulse"></div>
            <div className="w-[100px] h-[30px] rounded-md bg-gray-300 animate-pulse"></div>
            <div className="w-[50px] h-[30px] rounded-md bg-gray-300 animate-pulse"></div>
            <div className="w-full justify-end flex">
              <div className="w-[70px] h-[30px] rounded-md bg-gray-300 animate-pulse self-end"></div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white w-full flex justify-between px-6 py-6">
        <div className="flex items-center gap-8">
          <div className="w-[70px] h-[70px] rounded-md bg-gray-300 animate-pulse"></div>
          <div className="flex flex-col gap-3">
            <div className="w-[120px] h-[30px] rounded-md bg-gray-300 animate-pulse"></div>
            <div className="w-[70px] h-[20px] rounded-md bg-gray-300 animate-pulse"></div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-[120px] h-[40px] rounded-md bg-gray-300 animate-pulse"></div>
          <div className="w-[120px] h-[40px] rounded-md bg-gray-300 animate-pulse"></div>
        </div>
      </div>
    </li>
  );
}

function DeleteConfirmModal({ id, setShowConfirmModal }) {
  const deleteRule = useRulesStore((state) => state.deleteRule);
  const [loading, setLoading] = useState(false);
  const deleteHandler = async () => {
    setLoading(true);
    deleteRule(id)
      .then(() => {
        notification({
          status: "success",
          message: "Rule deleted successfully",
        });
        setShowConfirmModal(true);
      })
      .catch((error) => {
        notification({
          status: "error",
          message:
            error?.message ?? "Error deleting rule. Something went wrong",
        });
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="fixed inset-0 z-[300] flex h-full w-full items-center justify-center bg-black/50 backdrop:blur-md md:fixed">
      <div className="w-full max-w-sm bg-white shadow-lg rounded-xl">
        <div className="px-4 py-5 sm:p-6">
          <svg
            className="text-gray-900 w-9 h-9"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
          <p className="mt-5 text-xl font-bold text-gray-900">Delete Rule?</p>
          <p className="mt-3 text-sm font-medium text-gray-500">
            Please confirm if you would like to delete this rule. This action
            cannot be undone.
          </p>
          <div className="flex items-center mt-8 space-x-4">
            <button
              type="button"
              onClick={() => setShowConfirmModal(false)}
              disabled={loading}
              className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-gray-600 transition-all duration-200 bg-white border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 hover:bg-gray-50 hover:text-gray-900"
            >
              Cancel
            </button>

            <button
              onClick={() => deleteHandler()}
              disabled={loading}
              type="button"
              className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-semibold leading-5 text-white transition-all duration-200 bg-red-500 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 hover:bg-red-700"
            >
              Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
