/* eslint-disable @next/next/no-img-element */

import { useRulesStore } from "@/store/rules.store";
import { useEffect, useState } from "react";
import notification from "../../components/notification";
import OneProduct from "./oneProduct";
import useDebounce from "@/app/utils/useDebounce";

interface ItemRule {
  id: string;
  name: string;
  price: string;
  url: string;
}

const PAGE_SIZE = 20;

const TagProducts = (props: {
  handleModalClose: () => void;
  rule: any;
  sendIds: (val: ItemRule[]) => void;
  alreadySelectedIds: ItemRule[];
}) => {
  const [selectedIds, setSelectedIds] = useState<ItemRule[]>([]);

  useEffect(() => {
    if (props.rule?.items?.length > 0) {
      setSelectedIds(props.rule?.items);
    }
    if (props.alreadySelectedIds.length > 0) {
      setSelectedIds((prev) => [...prev, ...props.alreadySelectedIds]);
    }
  }, [props.rule, props.alreadySelectedIds]);

  const [searchTerm, setSearchTerm] = useState("");

  const searchProducts = useRulesStore((state) => state.searchProducts);
  const searchCollections = useRulesStore((state) => state.searchCollections);

  const [searchResults, setSearchResults] = useState<any[]>([]);
  console.log(searchResults);
  const [allItems, setAllItems] = useState<any[]>([]);

  const [isLoading, setIsLoading] = useState(false);

  // pagination, 30 per page
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const search = async (term?: string) => {
    setIsLoading(true);

    // search locally in searchResults
    if (term) {
      const results = searchResults.filter((item) =>
        item?.title.toLowerCase().includes(term.trim().toLowerCase())
      );
      setSearchResults(results);
      setIsLoading(false);
      return;
    }

    switch (props.rule?.scope.toUpperCase()) {
      case "PRODUCTS":
        searchProducts()
          .then((res: any) => {
            setSearchResults(res?.data.slice(0, PAGE_SIZE));
            setTotalPages(Math.ceil(res?.data?.length / PAGE_SIZE));
            setAllItems(res?.data);
            setIsLoading(false);
          })
          .catch((err: any) => {
            console.log(err);
            notification({
              status: "error",
              message: err?.messsage ?? "Something went wrong",
            });
            setIsLoading(false);
          });

        break;
      case "COLLECTIONS":
        searchCollections()
          .then((res: any) => {
            console.log(res?.data);
            setSearchResults(res?.data.slice(0, PAGE_SIZE));
            setTotalPages(Math.ceil(res?.data?.length / PAGE_SIZE));
            setAllItems(res?.data);
            setIsLoading(false);
          })
          .catch((err: any) => {
            console.log(err);
            notification({
              status: "error",
              message: err?.messsage ?? "Something went wrong",
            });
            setIsLoading(false);
          });

        break;

      case "CART":
        break;

      default:
        break;
    }
  };

  useEffect(() => {
    if (searchResults?.length === 0) {
      search();
    }
  }, []);

  useEffect(() => {
    // remove scroll in body
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  // @ts-ignore
  const debouncedValue: string = useDebounce(searchTerm, 500);

  useEffect(() => {
    if (debouncedValue) {
      search(debouncedValue);
    } else if (!debouncedValue || debouncedValue === "") {
      setSearchResults(allItems);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedValue]);

  const removeDuplicates = (arr: ItemRule[]) => {
    const uniqueIds: string[] = [];
    const uniqueArr: ItemRule[] = [];
    arr.forEach((item) => {
      if (!uniqueIds.includes(item.id.toString())) {
        uniqueIds.push(item.id.toString());
        uniqueArr.push(item);
      }
    });
    // convert all ids to string
    uniqueArr.forEach((item) => {
      item.id = item.id.toString();
    });
    return uniqueArr;
  };

  const addProductsAction = async () => {
    props.sendIds(removeDuplicates(selectedIds));
  };

  const loadPage = (page: number) => {
    setCurrentPage(page);
    setSearchResults(allItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
  };

  return (
    <div className="fixed inset-0 z-[200] flex h-screen w-screen items-center justify-end bg-black/50 backdrop:blur-md">
      <div className="h-full overflow-hidden bg-white w-[400px]">
        <div className="flex flex-col h-full">
          <div className="flex-shrink-0 px-4 py-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold tracking-widest text-gray-500 uppercase">
                Select{" "}
                {props.rule?.scope.toUpperCase() === "COLLECTIONS"
                  ? "collections"
                  : "products"}
              </p>

              <button
                type="button"
                onClick={props.handleModalClose}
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
          <div
            className={`${
              totalPages > 1 && !searchTerm ? "h-[75%] " : "h-[81%] "
            }`}
          >
            <div className="px-4 py-2 sm:px-6 pb-0 h-full">
              <div className="flow-root h-full">
                <form
                  className="w-full my-2 mb-6 relative h-max"
                  onSubmit={(e) => e.preventDefault()}
                >
                  <input
                    type="text"
                    placeholder={`Search ${
                      props.rule?.scope.toUpperCase() === "COLLECTIONS"
                        ? "collections"
                        : "products"
                    }`}
                    name="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="block w-full px-4 py-3 pl-10 text-sm font-normal text-gray-900 placeholder-gray-500 bg-white border border-gray-300 rounded-md caret-gray-900 focus:ring-gray-900 focus:border-gray-900"
                  />
                  <svg
                    role="button"
                    onClick={(e) => e.preventDefault()}
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="lucide lucide-search absolute left-2 top-1/2 -translate-y-1/2"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3" />
                  </svg>
                </form>
                {isLoading && searchResults?.length === 0 && (
                  <div className="flex items-center justify-center">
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
                {searchResults?.length > 0 && (
                  <ul className="divide-y divide-gray-200 divide-dotted h-full self-end mt-auto pb-24 space-y-3 my-1 overflow-y-auto no-scrollbar">
                    {searchResults?.map((product: any) => (
                      <OneProduct
                        key={product?.id}
                        product={product}
                        addToList={(val: any) => {
                          // if single product, remove all other products
                          if (props.rule?.scope.toUpperCase() === "PRODUCTS") {
                            // setSelectedIds([val]);
                            setSelectedIds([...selectedIds, val]);
                            return;
                          }
                          // if multiple products, add to list
                          if (
                            props.rule?.scope.toUpperCase() === "ALL_PRODUCTS"
                          ) {
                            setSelectedIds([...selectedIds, val]);
                          }
                          // if categories, add to list
                          if (
                            props.rule?.scope.toUpperCase() === "COLLECTIONS"
                          ) {
                            setSelectedIds([...selectedIds, val]);
                          }
                        }}
                        removeFromList={(id: string) => {
                          setSelectedIds(
                            selectedIds.filter(
                              (item) => item.id.toString() !== id.toString()
                            )
                          );
                        }}
                        existsInList={
                          props.rule?.scope.toUpperCase() === "COLLECTIONS"
                            ? selectedIds.filter(
                                (item) => item.id === product?.id.toString()
                              ).length > 0
                            : selectedIds.filter(
                                (item) =>
                                  item.id ===
                                  product?.variants[0]?.id.toString()
                              ).length > 0
                        }
                        isVariant={false}
                        selectedIds={selectedIds}
                        isCategory={
                          props.rule?.scope.toUpperCase() === "COLLECTIONS"
                        }
                      />
                    ))}
                  </ul>
                )}
                {searchResults?.length === 0 && searchTerm && !isLoading && (
                  <div className="flex flex-col items-center justify-center h-1/3 w-full">
                    <p className="mt-2 text-sm font-medium text-gray-500">
                      No{" "}
                      {props.rule?.scope.toUpperCase() === "COLLECTIONS"
                        ? "collections"
                        : "products"}{" "}
                      found
                    </p>
                  </div>
                )}
                {searchResults?.length === 0 &&
                  !isLoading &&
                  searchTerm?.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-1/3 w-full">
                      <p className="mt-2 text-sm font-medium text-gray-500">
                        Search for a{" "}
                        {props.rule?.scope.toUpperCase() === "COLLECTIONS"
                          ? "collection"
                          : "product"}
                      </p>
                    </div>
                  )}
              </div>
            </div>
          </div>

          <div className="px-4 py-5 pt-0 border-t border-gray-200 relative z-20 bg-white sm:p-6 sm:pt-0">
            <div className="mt-5 space-y-3">
              {totalPages > 1 && !searchTerm && (
                <div className="w-full">
                  <ol className="flex justify-center text-xs font-medium space-x-1">
                    <li>
                      <button
                        onClick={() => loadPage(currentPage - 1)}
                        disabled={!(currentPage - 1 >= 1)}
                        className="inline-flex items-center justify-center w-8 h-8 border border-gray-100 rounded"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-3 h-3"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fill-rule="evenodd"
                            d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                            clip-rule="evenodd"
                          />
                        </svg>
                      </button>
                    </li>

                    {currentPage - 1 > 0 && (
                      <li>
                        <button
                          className="block w-8 h-8 text-center border border-gray-100 rounded leading-8"
                          onClick={() => loadPage(currentPage - 1)}
                        >
                          {currentPage - 1}
                        </button>
                      </li>
                    )}

                    <li className="block w-8 h-8 text-center text-white bg-blue-600 border-blue-600 rounded leading-8">
                      {currentPage}
                    </li>

                    {!(currentPage + 1 > totalPages) && (
                      <li>
                        <button
                          onClick={() => loadPage(currentPage + 1)}
                          className="block w-8 h-8 text-center border border-gray-100 rounded leading-8"
                        >
                          {currentPage + 1}
                        </button>
                      </li>
                    )}

                    {!(currentPage + 2 > totalPages) && (
                      <li>
                        <button
                          onClick={() => loadPage(currentPage + 2)}
                          className="block w-8 h-8 text-center border border-gray-100 rounded leading-8"
                        >
                          {currentPage + 2}
                        </button>
                      </li>
                    )}

                    <li>
                      <button
                        onClick={() => loadPage(currentPage + 1)}
                        disabled={currentPage + 1 > totalPages}
                        className="inline-flex items-center justify-center w-8 h-8 border border-gray-100 rounded"
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="w-3 h-3"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fill-rule="evenodd"
                            d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                            clip-rule="evenodd"
                          />
                        </svg>
                      </button>
                    </li>
                  </ol>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  addProductsAction();
                }}
                className="inline-flex items-center justify-center w-full px-6 py-3 text-sm font-bold text-white transition-all duration-200 bg-gray-900 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:bg-gray-700 disabled:bg-gray-300 disabled:text-gray-800"
              >
                Add{" "}
                {props.rule?.scope.toUpperCase() === "COLLECTIONS"
                  ? "Collections"
                  : "Products"}
              </button>

              <button
                onClick={() => {
                  props.handleModalClose();
                }}
                type="button"
                className="inline-flex items-center justify-center w-full px-6 py-2 text-sm font-bold text-gray-900 transition-all duration-200 bg-transparent border-2 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 hover:bg-gray-200 focus:bg-gray-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TagProducts;

function OneOneProduct({
  product,
  addToList,
  removeFromList,
  existsInList,
}: {
  product: any;
  addToList: () => void;
  removeFromList: () => void;
  existsInList: boolean;
}) {
  return (
    <label htmlFor={`product-${product?._id}`} className="flex py-5">
      <div className="flex-shrink-0">
        <img
          className="object-cover w-16 h-16 rounded-lg"
          src={
            product?.imageURL ??
            "https://cdn.shopify.com/s/files/1/0533/2089/files/placeholder-images-image_large.png?format=webp&v=1530129081"
          }
          alt=""
          onError={(e) => {
            e.currentTarget.src =
              "https://cdn.shopify.com/s/files/1/0533/2089/files/placeholder-images-image_large.png?format=webp&v=1530129081";
          }}
        />
      </div>

      <div className="flex items-stretch justify-between flex-1 ml-5 space-x-5">
        <div className="flex flex-col justify-between flex-1">
          <p className="text-sm font-bold text-gray-900">{product?.name}</p>
          <p className="mt-1.5 text-sm font-medium text-gray-500">
            Qty: {product?.quantity}
          </p>
        </div>

        <div className="flex flex-col items-end justify-between">
          <p className="flex-shrink-0 w-20 text-sm font-bold text-right text-gray-600">
            ${product?.price?.$numberDecimal}
          </p>

          <input
            checked={existsInList}
            onChange={() => {
              if (existsInList) {
                removeFromList();
              } else {
                addToList();
              }
            }}
            type="checkbox"
            name={`product-${product?._id}`}
            id={`product-${product?._id}`}
            className="h-6 w-6 accent-[#104553] disabled:accent-slate-400"
          />
        </div>
      </div>
    </label>
  );
}
