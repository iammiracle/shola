"use client";
import Image from "next/image";
import React, { useState } from "react";
import { useParams, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth.store";
import DropDown from "./dropdown";

const Frame = (props) => {
  const { storeid } = useParams();

  const pathname = usePathname();

  const user_data = useAuthStore((state) => state.user_data);

  console.log(user_data);

  const [showDropdown, setShowDropdown] = useState(false);

  return (
    <React.Fragment>
      <div className="flex flex-col flex-1 bg-white min-h-screen">
        <header className="bg-white border-b border-gray-200">
          <div className="px-4 mx-auto">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center -m-2 lg:hidden">
                <button
                  type="button"
                  className="inline-flex items-center justify-center p-2 text-gray-400 bg-white rounded-lg hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600"
                >
                  <svg
                    className="w-6 h-6"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 12h16M4 18h16"
                    ></path>
                  </svg>
                </button>
              </div>

              <div className="flex ml-6 mr-auto lg:ml-0">
                <div className="flex items-center flex-shrink-0">
                  <img
                    className="block w-auto h-8 lg:hidden"
                    src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/logo-symbol.svg"
                    alt=""
                  />
                  <img
                    className="hidden w-auto h-8 lg:block"
                    src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/logo.svg"
                    alt=""
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-6 sm:ml-5">
                {/* <div className="relative">
                                <button type="button" className="p-1 text-gray-700 transition-all duration-200 bg-white rounded-full hover:text-gray-900 focus:outline-none hover:bg-gray-100">
                                    <svg className="w-6 h-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                                    </svg>
                                </button>
                                <span className="inline-flex items-center px-1.5 absolute -top-px -right-1 py-0.5 rounded-full text-xs font-semibold bg-indigo-600 text-white"> 2 </span>
                            </div>

                            <div className="relative">
                                <button type="button" className="p-1 text-gray-700 transition-all duration-200 bg-white rounded-full hover:text-gray-900 focus:outline-none hover:bg-gray-100">
                                    <svg className="w-6 h-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
                                    </svg>
                                </button>
                                <span className="inline-flex items-center px-1.5 absolute -top-px -right-1 py-0.5 rounded-full text-xs font-semibold bg-indigo-600 text-white"> 6 </span>
                            </div> */}

                <button
                  type="button"
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center max-w-xs rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600"
                >
                  <img
                    className="object-cover w-8 h-8 bg-gray-300 rounded-full"
                    src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/vertical-menu/1/avatar-male.png"
                    alt=""
                  />
                  <span className="hidden ml-2 text-sm font-medium text-gray-900 md:block">
                    {user_data?.data?.data?.first_name ?? ""}{" "}
                    {user_data?.data?.data?.last_name ?? ""}
                  </span>
                  <svg
                    className="w-4 h-4 ml-3 text-gray-500"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="flex flex-1 ">
          <div className="hidden border-r border-gray-200 md:flex md:w-64 md:flex-col">
            <div className="flex flex-col pt-5 overflow-y-auto">
              <div className="flex flex-col justify-between flex-1 h-full px mt-8">
                <div className="space-y-4">
                  <nav className="flex-1 space-y-2">
                    <Link
                      href={`/${storeid}`}
                      className={`flex items-center px-4 py-3 text-sm font-medium transition-all duration-200 group ${
                        pathname === `/${storeid}`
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

                    {/* <a href="#" title="" className="flex items-center px-4 py-3 text-sm font-medium transition-all duration-200 text-gray-900  hover:bg-gray-200 group">
                                        <svg className="flex-shrink-0 w-5 h-5 mr-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                                        </svg>
                                        Products
                                    </a> */}

                    <Link
                      href={`/${storeid}/bargains`}
                      className={`flex items-center px-4 py-3 text-sm font-medium transition-all duration-200  hover:bg-gray-200 group ${
                        pathname === `/${storeid}/bargains`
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

                    {/* <a href="/sessions" title="" className="flex items-center px-4 py-3 text-sm font-medium transition-all duration-200 text-gray-900  hover:bg-gray-200 group">
                                        <svg className="flex-shrink-0 w-5 h-5 mr-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" />
                                        </svg>
                                        Sessions
                                    </a> */}

                    <hr className="border-gray-200" />

                    <Link
                      href={`/${storeid}/rules`}
                      className={`flex items-center px-4 py-3 text-sm font-medium transition-all duration-200  hover:bg-gray-200 group ${
                        pathname === `/${storeid}/rules`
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

                    {/* <a href="#" title="" className="flex items-center px-4 py-3 text-sm font-medium transition-all duration-200 text-gray-900  hover:bg-gray-200 group">
                                        <svg className="flex-shrink-0 w-5 h-5 mr-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                                        </svg>
                                        Customers
                                    </a> */}

                    {/* <a href="#" title="" className="flex items-center px-4 py-3 text-sm font-medium transition-all duration-200 text-gray-900  hover:bg-gray-200 group">
                                        <svg className="flex-shrink-0 w-5 h-5 mr-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                        </svg>
                                        Orders
                                    </a> */}

                    <Link
                      href={`/${storeid}/analytics`}
                      className={`flex items-center px-4 py-3 text-sm font-medium transition-all duration-200  hover:bg-gray-200 group ${
                        pathname === `/${storeid}/analytics`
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
                    </Link>

                    {/* <hr className="border-gray-200" /> */}
                  </nav>
                </div>
                {/* pb-4 mt-12 w fixed bottom-0 left-0 */}

                <div className="pb-4 mt-12 bottom-0 left-0">
                  <nav className="flex-1 space-y-1">
                    <Link
                      href={`/${storeid}/settings?tab=profile`}
                      className={`flex items-center px-4 py-3 text-sm font-medium transition-all duration-200  hover:bg-gray-200 group ${
                        pathname === `/${storeid}/settings`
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
                      Settings
                    </Link>
                  </nav>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col flex-1">
            <main>
              {/* <div className="py-6">
                            <div className="px-4 mx-auto max-w-7xl sm:px-6 md:px-8">
                                {props.children}
                            </div>
                        </div> */}

              <div className="py-0">
                <div className="px-0">{props.children}</div>
              </div>
            </main>
          </div>
        </div>
      </div>

      {showDropdown && <DropDown closeModal={() => setShowDropdown(false)} />}
    </React.Fragment>
  );
};
export default Frame;
