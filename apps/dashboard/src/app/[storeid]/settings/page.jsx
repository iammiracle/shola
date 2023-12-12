import Image from 'next/image'
import React from "react";
import Frame from '../components/frame';

const Settings = (props) => {
    return (
        <Frame>
            <div className="py-6">
                <div className="px-4 mx-auto sm:px-6 md:px-8">
                    <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
                </div>

                <div className="px-4 mx-auto mt-8 sm:px-6 md:px-8">
                    <div className="w-full pb-1 overflow-x-auto">
                        <div className="border-b border-gray-200">
                            <nav className="flex -mb-px space-x-10">
                                <a href="#" className="py-4 text-sm font-medium text-indigo-600 transition-all duration-200 border-b-2 border-indigo-600 whitespace-nowrap"> Profile </a>

                                <a href="#" className="py-4 text-sm font-medium text-gray-500 transition-all duration-200 border-b-2 border-transparent hover:border-gray-300 whitespace-nowrap"> Password </a>

                                <a href="#" className="py-4 text-sm font-medium text-gray-500 transition-all duration-200 border-b-2 border-transparent hover:border-gray-300 whitespace-nowrap"> Team </a>

                                <a href="#" className="py-4 text-sm font-medium text-gray-500 transition-all duration-200 border-b-2 border-transparent hover:border-gray-300 whitespace-nowrap"> Account Plan </a>

                            </nav>
                        </div>
                    </div>

                    <div className="mt-6">
                        <p className="text-base font-bold text-gray-900">Profile</p>
                        <p className="mt-1 text-sm font-medium text-gray-500">Lorem ipsum dolor sit amet, consectetur adipis.</p>
                    </div>

                    <form action="#" method="POST" className="max-w-3xl mt-12">
                        <div className="space-y-8">
                            <div className="sm:grid sm:grid-cols-3 sm:gap-5 sm:items-start">
                                <label htmlFor="" className="block text-sm font-bold text-gray-900 sm:mt-px sm:pt-2"> Profile Photo </label>
                                <div className="mt-2 sm:mt-0 sm:col-span-2">
                                    <div className="flex items-center space-x-6">
                                        <img className="flex-shrink-0 object-cover w-12 h-12 rounded-lg" src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/previews/settings/4/avatar-male.png" alt="" />
                                        <button type="button" className="text-sm font-semibold text-gray-400 transition-all duration-200 bg-white rounded-md hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-600">Remove</button>

                                        <button type="button" className="text-sm font-semibold text-indigo-600 transition-all duration-200 bg-white rounded-md hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600">Update</button>
                                    </div>
                                </div>
                            </div>

                            <div className="sm:grid sm:grid-cols-3 sm:gap-5 sm:items-start">
                                <label htmlFor="" className="block text-sm font-bold text-gray-900 sm:mt-px sm:pt-2"> First & Last Name </label>
                                <div className="mt-2 sm:mt-0 sm:col-span-2">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-5">
                                        <div>
                                            <input type="text" name="" id="" placeholder="" value="Martin" className="border block w-full px-4 py-3 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600" />
                                        </div>

                                        <div>
                                            <input type="text" name="" id="" placeholder="" value="Janiter" className="border block w-full px-4 py-3 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="sm:grid sm:grid-cols-3 sm:gap-5 sm:items-start">
                                <label htmlFor="" className="block text-sm font-bold text-gray-900 sm:mt-px sm:pt-2"> Email Address </label>
                                <div className="mt-2 sm:mt-0 sm:col-span-2">
                                    <input type="email" name="" id="" placeholder="" value="jane@example.com" className="border block w-full px-4 py-3 placeholder-gray-500 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600" />
                                </div>
                            </div>
                        

                            <div className="sm:grid sm:grid-cols-3 sm:gap-5 sm:items-start">
                                <label htmlFor="" className="block text-sm font-bold text-gray-900 sm:mt-px sm:pt-2"> Website </label>
                                <div className="mt-2 sm:mt-0 sm:col-span-2">
                                    <div className="relative flex">
                                        <div className="inline-flex items-center px-3 text-gray-900 border border-r-0 border-gray-300 rounded-l-lg bg-gray-50 sm:text-sm">https://</div>

                                        <input
                                            type="url"
                                            name=""
                                            id=""
                                            placeholder=""
                                            value="postcrafts.co"
                                            className="border flex-1 block w-full min-w-0 px-4 py-3 placeholder-gray-500 border-gray-300 rounded-none rounded-r-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm caret-indigo-600"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mt-6 sm:mt-12">
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold leading-5 text-white transition-all duration-200 bg-indigo-600 border border-transparent rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-600 hover:bg-indigo-500"
                            >
                                Update
                            </button>
                        </div>
                    </form>
                </div>
            </div>

        </Frame>
    )
}

export default Settings;