"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";

const BargainSessions = ({ sessions, setActiveSession, activeSessionId }) => {
  useEffect(() => {
    if (sessions?.length > 0) {
      setActiveSession(sessions[0]);
    }
  }, [sessions]);

  return (
    <React.Fragment>
      <div className="hidden bg-gray-50 md:flex md:w-84 md:flex-col pl-0">
        <div className="flex flex-col pt-5 overflow-y-auto no-scrollbar">
          <h1 className="px-2 text-2xl font-semibold text-gray-900 pl-4">
            Bargains
          </h1>

          <div className="flex flex-col justify-between flex-1 h-full mt-6">
            <div className="space-y-4">
              <div className="flex-1 hidden ml-auto lg:block px-2">
                <label htmlFor="" className="sr-only">
                  {" "}
                  Search{" "}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                    <svg
                      className="w-5 h-5 text-gray-400"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      ></path>
                    </svg>
                  </div>

                  <input
                    type="search"
                    name=""
                    id=""
                    className="border block w-full py-2 pl-10 border-gray-300 rounded-lg focus:ring-indigo-600 focus:border-indigo-600 sm:text-sm"
                    placeholder="Search here"
                  />
                </div>
              </div>

              <nav className="flex-1 space-y-2">
                {sessions?.map((session) => (
                  <OneSession
                    key={session?.id}
                    {...session}
                    setActiveSession={() => setActiveSession(session)}
                    isActive={session?.id === activeSessionId}
                  />
                ))}
                {sessions === null && (
                  <div className="flex flex-col items-center justify-center flex-1 h-full">
                    <p className="mt-4 text-sm font-medium text-gray-500">
                      Loading...
                    </p>
                  </div>
                )}
                {sessions?.length === 0 && (
                  <div className="flex flex-col items-center justify-center flex-1 h-full">
                    <p className="mt-4 text-sm font-medium text-gray-500">
                      No sessions yet
                    </p>
                  </div>
                )}
              </nav>
            </div>

            {sessions?.length && <div className="px-5 pb-8 mt-16">
              <div className="flex items-center space-x-6">
                <a
                  href="#"
                  title=""
                  className="text-xs font-medium text-gray-500 hover:text-gray-900"
                >
                  {" "}
                  Privacy Policy{" "}
                </a>
                <a
                  href="#"
                  title=""
                  className="text-xs font-medium text-gray-500 hover:text-gray-900"
                >
                  {" "}
                  Terms of Service{" "}
                </a>
              </div>
            </div>}
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

// id: 1,
// slug: '5572090bdb5c48',
// truce: 0,
// store: { name: 'Quickstart (3130de83)-baa0f37b', slug: '5e7822aba7a643' },chats: [{
// sender: 'bot',
// message: 'Hello! How can I assist you today?',
// timestamp: '2023-12-28T14:02:29Z'
//   },]

function OneSession({
  id,
  slug,
  truce,
  store: { name: storeName, slug: storeSlug },
  chats,
  date_created,
  setActiveSession,
  isActive,
}) {
  return (
    <div
      onClick={() => setActiveSession()}
      className={`mt-2 space-y-6 px-4 py-3 cursor-pointer text-sm font-medium text-indigo-600 transition-all duration-200 group ${
        isActive ? "bg-indigo-100" : "bg-indigo-50"
      }`}
    >
      <div className="flex items-center justify-between space-x-5">
        <div className="flex items-center flex-1 min-w-0">
          <div className="relative flex-shrink-0">
            <img
              className="object-cover w-10 h-10 rounded-full"
              src="https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/table-stacked/3/avatar-female.png"
              alt=""
            />
            <div className="absolute -top-px -right-px w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"></div>
          </div>
          <div className="flex-1 min-w-0 ml-4">
            <p className="text-sm font-bold text-gray-900">
              {chats?.length > 0
                ? chats[0]?.sender === "bot"
                  ? "Bot"
                  : "Visitor"
                : ""}
            </p>
            <p className="mt-1 text-sm font-medium text-gray-500">
              {chats?.length > 0 ? chats[0]?.message : ""}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs font-medium text-gray-900">
            {formatDuration(date_created ?? new Date())}
          </p>
          <span className="mt-2 text-xs font-semibold text-indigo-600 bg-indigo-50 border border-indigo-300 rounded-full inline-flex items-center px-1.5 py-1">
            {chats?.length ?? 0}
          </span>
        </div>
      </div>
    </div>
  );
}

function formatDuration(timestamp) {
  const currentTime = new Date();
  const elapsedTime = currentTime.getTime() - new Date(timestamp).getTime();
  const seconds = Math.floor(elapsedTime / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  const weeks = Math.floor(days / 7);
  const months = Math.floor(weeks / 4);
  const years = Math.floor(months / 12);

  if (seconds < 60) {
    return `${seconds}s`;
  } else if (minutes < 60) {
    return `${minutes}m`;
  } else if (hours < 24) {
    return `${hours}h`;
  } else if (days < 7) {
    return `${days}d`;
  } else if (weeks < 4) {
    return `${weeks}w`;
  } else if (months < 12) {
    return `${months}m`;
  } else if (years < 10) {
    return `${years}y`;
  } else {
    return "10y+";
  }
}

export default BargainSessions;
