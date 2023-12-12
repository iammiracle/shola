"use client";
import Image from 'next/image'
import React, {useState} from "react";
import Frame from '../components/frame';
import QuickCreateModal from './component/quick.create.modal';

const Rules = (props) => {
    const [showQuickCreateModal, setShowQuickCreateModal] = useState(false)

    const handleQuickCreateModal = () => {
        setShowQuickCreateModal(!showQuickCreateModal)
    }

    return (
        <Frame>
            <section className="py-12 sm:py-16 lg:py-10">
                <div className="px-4 m-auto sm:px-6 lg:px-8 max-w-7xl">
                    <div className="max-w-1xl mx-auto">

                        <div className="py-0">
                            <div className="px-4 mx-auto sm:px-6 lg:px-0 max-w-7xl">
                                <div className="flex items-center justify-between">
                                    <p className="text-lg font-bold text-gray-900">Bargin Rules</p>

                                    <button
                                        onClick={handleQuickCreateModal}
                                        type="button"
                                        className="inline-flex items-center justify-center px-5 py-2.5 text-sm leading-4 rounded-md border border-transparent transition-all duration-200 text-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 bg-indigo-600 hover:bg-indigo-500 font-semibold"
                                    >
                                        <svg className="w-5 h-5 mr-2 -ml-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                                        </svg>
                                        Quick Create
                                    </button>
                                </div>
                            </div>
                        </div>


                        <ul className="mt-10 space-y-5 sm:space-y-6 lg:space-y-8">
                            <li className="overflow-hidden border border-gray-200 divide-y divide-gray-200">
                                <div className="bg-gray-50">
                                    <div className="px-4 py-4 sm:px-6">
                                        <div className="inline-grid grid-cols-1 gap-y-4 sm:grid-cols-3 sm:gap-x-20">
                                            <div>
                                                <p className="text-sm font-medium text-gray-500 mb-3">Rule Name</p>
                                                <p className="mt-0.5 text-sm font-bold text-gray-900">Default Rule (All Products)</p>
                                            </div>

                                            <div>
                                                <p className="text-sm font-medium text-gray-500 mb-3">Type</p>
                                                <p className="mt-0.5 text-sm font-bold text-gray-900">Individual Product</p>
                                            </div>

                                            <div>
                                                <p className="text-sm font-medium text-gray-500 mb-3">Truce</p>
                                                <p className="mt-0.5 text-sm font-bold text-gray-900">39%</p>
                                            </div>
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
                                                                <img className="object-cover w-16 h-16 rounded" src="https://cdn.rareblocks.xyz/collection/clarity-ecommerce/images/order-details/2/logo-1.png" alt="" />
                                                            </div>

                                                            <div className="ml-5">
                                                                <p className="text-base font-bold leading-tight text-gray-900">Clarity UI Landing Kit</p>
                                                                <div className="flex items-center mt-1.5 space-x-3 lg:space-x-4">
                                                                    <p className="text-xs font-medium text-gray-500 sm:text-sm">Lifetime access</p>
                                                                    {/* <span className="text-xs text-gray-200 sm:text-sm"> | </span>
                                                                    <p className="text-xs font-medium text-red-500 sm:text-sm">Expires 17/03/22</p> */}
                                                                </div>
                                                                
                                                            </div>
                                                        </div>

                                                        <div className="mt-5 ml-auto sm:mt-0">
                                                            <button
                                                                type="button"
                                                                className="
                                                                    inline-flex
                                                                    items-center
                                                                    justify-center
                                                                    px-4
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
                                                                Deactive
                                                                {/* <svg className="w-4 h-4 ml-2 -mr-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                                                                </svg> */}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </section>

            {
                showQuickCreateModal && (<QuickCreateModal handleQuickCreateModal={handleQuickCreateModal}/>)
            }

            

            

        </Frame>
    )
}

export default Rules