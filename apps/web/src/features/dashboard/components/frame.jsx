/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useCallback, useEffect, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/features/dashboard/store/auth.store";
import DropDown from "./dropdown";
import { useStoreStore } from "@/features/dashboard/store/store.store";
import { useRulesStore } from "@/features/dashboard/store/rules.store";
import notification from "./notification";
import { generateAvatar } from "@/features/dashboard/utils/avatar";
import { motion, AnimatePresence } from "framer-motion";

const Frame = (props) => {
  const { storeid } = useParams();

  const pathname = usePathname();
  const router = useRouter();

  const user_data = useAuthStore((state) => state.user_data);
  const getLoggedInUser = useAuthStore((state) => state.getLoggedInUser);

  const resetAuth = useAuthStore((state) => state.resetAuth);
  const resetStore = useStoreStore((state) => state.resetStore);
  const resetRules = useRulesStore((state) => state.resetRules);
  const resetProductsAndCollections = useRulesStore(
    (state) => state.resetProductsAndCollections
  );

  useEffect(() => {
    if (!user_data?.access_token) {
      setTimeout(() => {
        resetAuth();
        resetStore();
        resetRules();
        router.replace("/auth/login");
      }, 1500);
    }
  }, [user_data]);

  const getLoggedInProfile = () => {
    getLoggedInUser()
      .then((res) => {
        console.log("");
      })
      .catch((err) => {
        console.error(err);
        resetAuth();
        resetStore();
        resetRules();
        router.replace("/auth/login");
      });
  };

  useEffect(() => {
    getLoggedInProfile();
  }, []);

  const getStore = useStoreStore((state) => state.getStore);

  const getStoreDetails = () => {
    getStore()
      .then((res) => {
        console.log("");
      })
      .catch((error) => {
        console.error(error);
        if (error?.message === "Store not found") {
          notification({
            message: "Store not found.",
            status: "error",
          });
          resetAuth();
          resetStore();
          resetRules();
          router.replace("/auth/login");
          return;
        }
        notification({
          message: error?.message ?? "Error getting store. Please try again.",
          status: "error",
        });
      });
  };

  useEffect(() => {
    getStoreDetails();
  }, []);

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  const [showMobileNav, setShowMobileNav] = React.useState(false);

  if (!isReady) return null;

  return (
    <React.Fragment>
      <div className="flex flex-col flex-1 bg-white min-h-screen pt-[40px]">
        <header className="bg-white z-[100] fixed top-0 inset-x-0 border-b border-gray-200">
          <div className="px-4 mx-auto">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center -m-2 lg:hidden">
                <button
                  type="button"
                  onClick={() => setShowMobileNav(!showMobileNav)}
                  className="inline-flex items-center justify-center p-2 text-gray-400 bg-white rounded-lg hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600"
                >
                  {!showMobileNav ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="32"
                      height="32"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      className="lucide lucide-menu"
                    >
                      <line x1="4" x2="20" y1="12" y2="12" />
                      <line x1="4" x2="20" y1="6" y2="6" />
                      <line x1="4" x2="20" y1="18" y2="18" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="32"
                      height="32"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      className="lucide lucide-x"
                    >
                      <path d="M18 6 6 18" />
                      <path d="m6 6 12 12" />
                    </svg>
                  )}
                </button>
              </div>

              <div className="flex ml-6 mr-auto lg:ml-0">
                <Link href="/dashboard" className="flex items-center flex-shrink-0">
                  <img
                    className="block w-auto h-8 lg:hidden"
                    src="/icon-b.png"
                    alt=""
                  />
                  <img
                    className="hidden w-auto h-8 lg:block"
                    src="/bargain.png"
                    alt=""
                  />
                </Link>
              </div>

              <div className="flex items-center justify-end space-x-6 sm:ml-5">
                <button
                  type="button"
                  className="flex items-center max-w-xs rounded-full hover:transform-none transform-none"
                >
                  {user_data?.data?.data?.first_name && (
                    <img
                      src={generateAvatar(
                        user_data?.data?.data?.first_name +
                          " " +
                          user_data?.data?.data?.last_name
                      )}
                      className="h-8 w-8 rounded-full"
                      alt={
                        user_data?.data?.data?.first_name +
                        " " +
                        user_data?.data?.data?.last_name
                      }
                    />
                  )}
                  <span className="hidden ml-2 text-sm font-medium text-gray-900 md:block">
                    {user_data?.data?.data?.first_name ?? ""}{" "}
                    {user_data?.data?.data?.last_name ?? ""}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="flex flex-1">
          <div className="hidden border-r fixed z-[100] left-0 top-0 pt-[13px] bottom-0 h-auto border-gray-200 md:flex md:w-[13rem] md:flex-col">
            <div className="flex flex-col pt-5 overflow-y-auto h-full">
              <div className="flex flex-col justify-between flex-1 h-full px mt-8">
                <div className="space-y-4">
                  <nav className="flex-1 space-y-2">
                    <Link
                      href={`/dashboard/${storeid}`}
                      className={`flex items-center px-4 py-3 text-sm font-medium transition-all duration-200 group ${
                        pathname === `/dashboard/${storeid}`
                          ? "text-indigo-600 bg-indigo-50"
                          : "text-gray-900"
                      }`}
                    >
                      <svg
                        className="flex-shrink-0 w-5 h-5 mr-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                        />
                      </svg>
                      Overview
                    </Link>
                    <Link
                      href={`/dashboard/${storeid}/bargains`}
                      className={`flex items-center px-4 py-3 text-sm font-medium transition-all duration-200  hover:bg-gray-200 group ${
                        pathname === `/dashboard/${storeid}/bargains`
                          ? "text-indigo-600 bg-indigo-50"
                          : "text-gray-900"
                      }`}
                    >
                      <svg
                        className="flex-shrink-0 w-5 h-5 mr-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M7 8h10M7 12h4m-6 6h6l-2-2H5a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v11a2 2 0 01-2 2h-3l-4 4v-4z"
                        />
                      </svg>
                      Bargains
                    </Link>

                    <Link
                      href={`/dashboard/${storeid}/rules`}
                      className={`flex items-center px-4 py-3 text-sm font-medium transition-all duration-200  hover:bg-gray-200 group ${
                        pathname === `/dashboard/${storeid}/rules` ||
                        pathname?.includes("rules")
                          ? "text-indigo-600 bg-indigo-50"
                          : "text-gray-900"
                      }`}
                    >
                      <svg
                        className="flex-shrink-0 w-5 h-5 mr-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
                        />
                      </svg>
                      Rules
                    </Link>
                    <hr className="border-gray-200" />
                    {/* <Link
                      href={`/dashboard/${storeid}/#`}
                      className={`flex items-center px-4 py-3 text-sm font-medium transition-all duration-200  hover:bg-gray-200 group ${
                        pathname === `/dashboard/${storeid}/analytics`
                          ? "text-indigo-600 bg-indigo-50"
                          : "text-gray-900"
                      }`}
                    >
                      <svg
                        className="flex-shrink-0 w-5 h-5 mr-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
                      Performance
                    </Link> */}
                  </nav>
                </div>

                <div className="pb-4 mt-12 bottom-0 left-0 w-full">
                  <nav className="flex-1 space-y-1 w-full">
                    <Link
                      href={`/dashboard/${storeid}/settings?tab=profile`}
                      className={`flex items-center px-4 py-3 w-full text-sm font-medium transition-all duration-200  hover:bg-gray-200 group ${
                        pathname === `/dashboard/${storeid}/settings`
                          ? "text-indigo-600 bg-indigo-50"
                          : "text-gray-900"
                      }`}
                    >
                      <svg
                        className="flex-shrink-0 w-5 h-5 mr-4"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                        />
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                        />
                      </svg>
                      Account Settings
                    </Link>

                    <button
                      onClick={() => {
                        resetAuth();
                        resetStore();
                        resetRules();
                        resetProductsAndCollections();
                        localStorage.removeItem("activeShop");
                        router.replace("/auth/login");
                      }}
                      className={`flex items-center px-4 w-full py-3 text-gray-900 text-sm font-medium transition-all duration-200 hover:transform-none hover:bg-gray-200 group`}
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
                        className="flex-shrink-0 w-5 h-5 mr-4"
                      >
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" x2="9" y1="12" y2="12" />
                      </svg>
                      Logout
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col flex-1 md:ml-[13rem] mt-6">
            <main>
              <div className="py-0">
                <div className="px-0">{props.children}</div>
              </div>
            </main>
          </div>
        </div>
      </div>
      <AnimatePresence>
        {showMobileNav && (
          <MobileNav setShowMobileNav={() => setShowMobileNav(false)} />
        )}
      </AnimatePresence>
    </React.Fragment>
  );
};
export default Frame;

function MobileNav({ setShowMobileNav }) {
  const { storeid } = useParams();

  const resetAuth = useAuthStore((state) => state.resetAuth);
  const resetStore = useStoreStore((state) => state.resetStore);
  const resetRules = useRulesStore((state) => state.resetRules);
  const resetProductsAndCollections = useRulesStore(
    (state) => state.resetProductsAndCollections
  );

  const router = useRouter();

  return (
    <motion.aside
      initial={{ width: 0, opacity: 0 }}
      animate={{ width: "100%", opacity: 1 }}
      exit={{ width: 0, opacity: 0, transition: { duration: 0.3 } }}
      transition={{
        ease: "easeInOut",
        duration: 0.5,
      }}
      style={{ originY: 0 }}
      className="fixed right-0 bottom-0 top-[60px] border-t-gray-200 border-[1px] h-auto overflow-hidden w-screen z-[60] bg-white flex flex-col p-4"
    >
      <div className="flex flex-col items-center gap-4 relative z-20 h-max">
        <OneItem
          text="Overview"
          link={`/dashboard/${storeid}`}
          close={() => setShowMobileNav()}
        />
        <OneItem
          text="Bargains"
          link={`/dashboard/${storeid}/bargains`}
          close={() => setShowMobileNav()}
        />
        <OneItem
          text="Rules"
          link={`/dashboard/${storeid}/rules`}
          close={() => setShowMobileNav()}
        />
        <OneItem
          text="Account Settings"
          link={`/dashboard/${storeid}/settings?tab=profile`}
          close={() => setShowMobileNav()}
        />
      </div>
      <div className="flex flex-col items-center gap-4 mt-auto min-w-[300px]">
        {storeid ? (
          <button
            onClick={() => {
              resetAuth();
              resetStore();
              resetRules();
              resetProductsAndCollections();
              localStorage.removeItem("activeShop");
              router.replace("/auth/login");
            }}
            className="text-[#334651] font-semibold text-base hover:bg-secondary/30 xs:bg-transparent xs:w-max w-full bg-indigo-500/10 px-4 py-2 xs:rounded-3xl rounded-lg transition-all ease-in duration-300"
          >
            Logout
          </button>
        ) : (
          <Link
            href="/auth/login"
            className="border-indigo-500 border-[1px] text-center  rounded-full w-full px-12 py-2.5 text-indigo-500 font-semibold hover:bg-indigo-500 hover:text-white transition-all ease-in duration-300"
          >
            Login
          </Link>
        )}
      </div>
    </motion.aside>
  );
}

function OneItem({ text, link, close }) {
  const pathname = usePathname();
  return (
    <Link
      href={link}
      onClick={(e) => {
        if (pathname === link) {
          e.preventDefault();
          close();
        }
      }}
      className="text-[#334651] font-semibold text-base hover:bg-secondary/30 xs:bg-transparent xs:w-max w-full bg-indigo-500/10 px-4 py-2 xs:rounded-3xl rounded-lg transition-all ease-in duration-300"
    >
      {text}
    </Link>
  );
}
