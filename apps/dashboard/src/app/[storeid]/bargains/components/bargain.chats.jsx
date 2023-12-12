"use client";
import Image from 'next/image'
import React, {useState} from "react";


const BargainChats = () => {
    return (
        <React.Fragment>
            <div className="flex flex-col flex-grow p-6">
                <div className="flex-1 overflow-y-auto">
                    <div className="px-4 mx-auto sm:px-6 md:px-8">
                        {/* <h1 className="text-2xl font-semibold text-gray-900">Chat</h1> */}
                        {/* Chat messages go here */}
                    </div>
                </div>

                {/* Chat Input */}
                <div className="mt-4 w-full">
                    <input
                        type="text"
                        className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="Type your message here..."
                    />
                </div>
            </div>
        </React.Fragment>
    )

}

export default BargainChats;