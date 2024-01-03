import React, { useState } from "react";
import notification from "../../components/notification";
import { useRulesStore } from "@/store/rules.store";
import { useParams, useRouter } from "next/navigation";

const QuickCreateModal = (props) => {
  const [name, setName] = useState("");
  const [scope, setScope] = useState("PRODUCTS");
  const [threshold, setThreshold] = useState(10);

  const createRule = useRulesStore((state) => state.createRule);
  const { storeid } = useParams();

  const router = useRouter();

  const create = (e) => {
    e.preventDefault();
    const body = {
      name,
      scope,
      threshold,
      objective: "INCREASE_CONVERSION",
      items: [],
    };

    createRule(body)
      .then((res) => {
        notification({
          message: "Rule created successfully.",
          status: "success",
        });
        router.push(`/${storeid}/rules/${res?.data?.slug}`);
      })
      .catch((error) => {
        notification({
          message: error?.message ?? "Error creating rule. Please try again.",
          status: "error",
        });
      });
  };

  return (
    <div className="fixed inset-0 z-[200] flex h-screen w-screen items-center justify-end bg-black/50 backdrop:blur-md">
      <div className="h-full overflow-hidden bg-white">
        <div className="flex flex-col h-full">
          <div className="flex-shrink-0 px-4 py-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-widest text-gray-500 uppercase">
                Quick Create
              </p>

              <button
                type="button"
                onClick={props.handleQuickCreateModal}
                className="p-2 -m-2 text-gray-500 transition-all duration-200 bg-transparent rounded-md hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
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
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="px-4 py-2 sm:px-6">
              <div className="flow-root">
                <div className="mt-5">
                  <label htmlFor="" className="text-sm font-bold text-gray-900">
                    Rule Name
                  </label>
                  <div className="mt-2">
                    <input
                      type="text"
                      name="name"
                      id="name"
                      autoFocus
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="block w-full px-4 py-3 placeholder-gray-500 border-gray-300 border rounded-md focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                    />
                  </div>
                </div>

                <div className="py-12 bg-white">
                  <div className=" mx-auto max-w-7xl ">
                    <div className="max-w-sm mx-auto">
                      <p className="text-sm font-bold text-gray-900">
                        Where do you want to bargin?
                      </p>

                      <div className="mt-6 space-y-4" x-data="{ selected: 2 }">
                        <div className="flex items-start">
                          <div className="flex items-center h-5 pt-1.5">
                            <input
                              type="radio"
                              name="scope"
                              id="products"
                              className="w-5 h-5 text-indigo-600 border-gray-300 focus:ring-0"
                              x-model="selected"
                              value="PRODUCTS"
                              checked={scope === "PRODUCTS"}
                              onChange={(e) => setScope(e.target.value)}
                            />
                          </div>

                          <div className="ml-4">
                            <label
                              htmlFor="products"
                              className="text-sm font-bold text-gray-900 cursor-pointer"
                            >
                              Products
                            </label>
                            <p className="mt-1 text-sm font-medium text-gray-500">
                              Customers can bargin on products you want
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start">
                          <div className="flex items-center h-5 pt-1.5">
                            <input
                              type="radio"
                              name="scope"
                              id="categories"
                              className="w-5 h-5 text-indigo-600 border-gray-300 focus:ring-0"
                              x-model="selected"
                              value="CATEGORIES"
                              checked={scope === "CATEGORIES"}
                              onChange={(e) => setScope(e.target.value)}
                            />
                          </div>

                          <div className="ml-4">
                            <label
                              htmlFor="categories"
                              className="text-sm font-bold text-gray-900 cursor-pointer"
                            >
                              Product Categories
                            </label>
                            <p className="mt-1 text-sm font-medium text-gray-500">
                              Customers can bargin on categories
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start">
                          <div className="flex items-center h-5 pt-1.5">
                            <input
                              type="radio"
                              name="scope"
                              id="collections"
                              className="w-5 h-5 text-indigo-600 border-gray-300 focus:ring-0"
                              x-model="selected"
                              value="COLLECTIONS"
                              checked={scope === "COLLECTIONS"}
                              onChange={(e) => setScope(e.target.value)}
                            />
                          </div>

                          <div className="ml-4">
                            <label
                              htmlFor="collections"
                              className="text-sm font-bold text-gray-900 cursor-pointer"
                            >
                              Product Collections
                            </label>
                            <p className="mt-1 text-sm font-medium text-gray-500">
                              Customers can bargin on collections
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start">
                          <div className="flex items-center h-5 pt-1.5">
                            <input
                              type="radio"
                              name="scope"
                              id="cart"
                              className="w-5 h-5 text-indigo-600 border-gray-300 focus:ring-0"
                              x-model="selected"
                              value="CART"
                              checked={scope === "CART"}
                              onChange={(e) => setScope(e.target.value)}
                            />
                          </div>

                          <div className="ml-4">
                            <label
                              htmlFor="cart"
                              className="text-sm font-bold text-gray-900 cursor-pointer"
                            >
                              Cart
                            </label>
                            <p className="mt-1 text-sm font-medium text-gray-500">
                              Bargin will be applied on your cart
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-1">
                  <label
                    htmlFor=""
                    className="text-xs font-semibold tracking-widest text-gray-500 uppercase"
                  >
                    Discount Threshold
                  </label>
                  <div className="mt-2">
                    <input
                      type="number"
                      name="threshold"
                      inputMode="numeric"
                      id="threshold"
                      value={threshold}
                      onChange={(e) => setThreshold(e.target.value)}
                      className="block w-full px-4 py-3 placeholder-gray-500 border-gray-300 border rounded-md focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="px-4 py-5 border-t border-gray-200 sm:p-6">
            <div className="mt-5 space-y-3">
              <button
                type="button"
                disabled={!name || !scope || !threshold}
                onClick={create}
                className="inline-flex items-center justify-center w-full px-6 py-4 text-sm font-bold text-white transition-all duration-200 bg-gray-900 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:bg-gray-700"
              >
                Create Rule
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickCreateModal;
