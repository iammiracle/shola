"use client";
import Image from 'next/image'
import React, {useState} from "react";


const ActiveBargainChatActions = () => {
    return (
        <React.Fragment>
            <div className="px-4 mx-auto w-full">
                <div className="flex items-center justify-between h-16 ">
                    <div className="flex items-center -m-2 lg">
                        <button type="button" className="flex items-center max-w-xs rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600">
                            <div className="relative flex-shrink-0">
                                <img className="object-cover w-10 h-10 bg-gray-300 rounded-full" src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/vertical-menu/1/avatar-male.png" alt="" />
                                <div className="absolute -top-px -right-px w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
                            </div>
                            <span className="hidden ml-2 text-sm font-medium text-gray-900 md:block"> Jacob Jones </span>
                        </button>
                        
                    </div>


                    <div className="flex items-center justify-end space-x-6 sm:ml-5">
                        <div className="relative">
                            <button type="button" className="p-1 text-gray-700 transition-all duration-200 bg-white rounded-full hover:text-gray-900 focus:outline-none hover:bg-gray-100">
                                <svg className="w-6 h-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"></path>
                                </svg>
                            </button>
                            <button type="button" className="inline-flex items-center justify-center p-2 text-gray-400 bg-white rounded-lg hover:text-gray-500 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600">
                                <svg className="w-6 h-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16"></path>
                                </svg>
                            </button>
                        </div>   
                                                        
                    </div>
                </div>
            </div>
        </React.Fragment>
    )
}

export default ActiveBargainChatActions;