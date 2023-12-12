"use client";
import Image from 'next/image'
import React, {useState} from "react";


const BargainSessions = () => {
    return (
        <React.Fragment>
            <div className="hidden bg-gray-50 md:flex md:w-84 md:flex-col">
                    <div className="flex flex-col pt-5 overflow-y-auto">
                        <h1 className="px-2 text-2xl font-semibold text-gray-900">Bargains</h1>
                       
                        <div className="flex flex-col justify-between flex-1 h-full mt-6">
                            <div className="space-y-4">

                                <div className="flex-1 hidden ml-auto lg:block px-2">
                                    <label htmlFor="" className="sr-only"> Search </label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                                            <svg className="w-5 h-5 text-gray-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                                            </svg>
                                        </div>

                                        <input type="search" name="" id="" className="border block w-full py-2 pl-10 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm" placeholder="Search here" />
                                    </div>
                                </div>

                                <nav className="flex-1 space-y-2">
                                    
                                    <div className="mt-2 space-y-6 px-4 py-3 text-sm font-medium text-indigo-600 transition-all duration-200 bg-indigo-50 group">
                                        <div className="flex items-center justify-between space-x-5">
                                            <div className="flex items-center flex-1 min-w-0">
                                                <div className="relative flex-shrink-0">
                                                    <img className="object-cover w-10 h-10 rounded-full" src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/table-stacked/3/avatar-female.png" alt="" />
                                                    <div className="absolute -top-px -right-px w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                                                </div>
                                                <div className="flex-1 min-w-0 ml-4">
                                                    <p className="text-sm font-bold text-gray-900">Arlene McCoy</p>
                                                    <p className="mt-1 text-sm font-medium text-gray-500">Hey! there I am available</p>
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-xs font-medium text-gray-900">05min</p>
                                                <span className="mt-2 text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-300 rounded-full inline-flex items-center px-1.5 py-1"> 18 </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-2 space-y-6 px-4 py-3 text-sm font-medium text-indigo-600 transition-all duration-200 bg-indigo-50 group">
                                        <div className="flex items-center justify-between space-x-5">
                                            <div className="flex items-center flex-1 min-w-0">
                                                <div className="relative flex-shrink-0">
                                                    <img className="object-cover w-10 h-10 rounded-full" src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/table-stacked/3/avatar-female-2.png" alt="" />
                                                    <div className="absolute -top-px -right-px w-3.5 h-3.5 bg-gray-300 border-2 border-white rounded-full"></div>
                                                </div>
                                                <div className="flex-1 min-w-0 ml-4">
                                                    <p className="text-sm font-bold text-gray-900">Darrell Steward</p>
                                                    <p className="mt-1 text-sm font-medium text-gray-500">Hey! there I am not available</p>
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-xs font-medium text-gray-900">05min</p>
                                            </div>
                                        </div>
                                    </div>


                                    <div className="mt-2 space-y-6 px-4 py-3 text-sm font-medium text-indigo-600 transition-all duration-200 bg-indigo-50 group">
                                        <div className="flex items-center justify-between space-x-5">
                                            <div className="flex items-center flex-1 min-w-0">
                                                <div className="relative flex-shrink-0">
                                                    <img className="flex-shrink-0 object-cover w-10 h-10 rounded-full" src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/previews/dashboards/1/avatar-male.png" alt="" />
                                                    <div className="absolute -top-px -right-px w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                                                </div>
                                                <div className="flex-1 min-w-0 ml-4">
                                                    <p className="text-sm font-bold text-gray-900">Jenny Wilson</p>
                                                    <p className="mt-1 text-sm font-medium text-gray-500">Hey! there I am available</p>
                                                </div>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-xs font-medium text-gray-900">05min</p>
                                                <span className="mt-2 text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-300 rounded-full inline-flex items-center px-1.5 py-1"> 18 </span>
                                            </div>
                                        </div>
                                    </div>                                    
                                </nav>
                            </div>

                            <div className="px-5 pb-8 mt-16">
                                <div className="flex items-center space-x-6">
                                    <a href="#" title="" className="text-xs font-medium text-gray-500 hover:text-gray-900"> Privacy Policy </a>
                                    <a href="#" title="" className="text-xs font-medium text-gray-500 hover:text-gray-900"> Terms of Service </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
        </React.Fragment>
    )

}

export default BargainSessions;