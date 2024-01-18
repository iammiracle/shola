/* eslint-disable @next/next/no-img-element */
import React from "react";

// id: 1,
// slug: '5572090bdb5c48',
// truce: 0,
// store: { name: 'Quickstart (3130de83)-baa0f37b', slug: '5e7822aba7a643' },chats: [{
// sender: 'bot',
// message: 'Hello! How can I assist you today?',
// timestamp: '2023-12-28T14:02:29Z'
//   },]

export default function Chat({ session, showSideProfile }) {
  return (
    <div className="justify-between flex flex-col h-full w-full">
      {session && (
        <div className="flex flex-col h-full justify-end relative">
          <div className="flex sm:items-center absolute top-0 left-0 w-full justify-between py-3 border-b-[1px] border-gray-200 px-4">
            <div className="relative flex items-center space-x-4">
              <div className="relative">
                <span className="absolute text-green-500 left-1/2 -translate-x-1/2 -bottom-2">
                  <svg width="12" height="12">
                    <circle cx="4" cy="4" r="4" fill="currentColor"></circle>
                  </svg>
                </span>
                <img
                  src="https://images.unsplash.com/photo-1549078642-b2ba4bda0cdb?ixlib=rb-1.2.1&amp;ixid=eyJhcHBfaWQiOjEyMDd9&amp;auto=format&amp;fit=facearea&amp;facepad=3&amp;w=144&amp;h=144"
                  alt=""
                  className="w-10 sm:w-10 h-10 sm:h-10 rounded-full"
                />
              </div>
              <div className="flex flex-col leading-tight">
                <div className="text-lg mt-1 flex items-center">
                  <span className="text-gray-900 font-semibold mr-3">
                    Visitor
                  </span>
                </div>
                <span className="text-xs text-gray-400">Visitor info</span>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => showSideProfile()}
                className="inline-flex items-center justify-center rounded-full border h-10 w-10 transition duration-500 ease-in-out text-gray-600 focus:outline-none"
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
                  className="lucide lucide-more-vertical text-gray-400"
                >
                  <circle cx="12" cy="12" r="1" />
                  <circle cx="12" cy="5" r="1" />
                  <circle cx="12" cy="19" r="1" />
                </svg>
              </button>
            </div>
          </div>
          <div
            id="messages"
            class={`flex flex-col space-y-4 p-3 overflow-y-scroll h-max pt-8 no-scrollbar pb-8 ${
              session?.chats?.length === 0 ? "justify-start" : "justify-start"
            }`}
          >
            {session?.chats.slice(3)?.map((message, i) => (
              <div key={i}>
                {message?.role === "user" ? (
                  <OutGoingMessage {...message} />
                ) : (
                  <IncomingMessage {...message} />
                )}
              </div>
            ))}
          </div>
          <div className="border-t-[1px] border-gray-200 px-0 pt-2 mb-2 sm:mb-2">
            <div className="relative flex">
              <input
                type="text"
                placeholder="Type a message here..."
                readOnly
                disabled
                className="w-full focus:outline-none focus:placeholder-gray-400 text-gray-600 bg-transparent placeholder-gray-600 pl-12 rounded-md py-3"
              />
              <div className="absolute right-0 items-center inset-y-0 hidden sm:flex">
                <button
                  disabled
                  type="button"
                  className="inline-flex items-center justify-center rounded-full h-10 w-10 transition duration-500 ease-in-out text-gray-500 hover:bg-gray-300 focus:outline-none"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    className="h-6 w-6 text-gray-600"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                    ></path>
                  </svg>
                </button>
                <button
                  disabled
                  type="button"
                  className="inline-flex items-center justify-center rounded-full h-10 w-10 transition duration-500 ease-in-out text-gray-500 hover:bg-gray-300 focus:outline-none"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    className="h-6 w-6 text-gray-600"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                    ></path>
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                    ></path>
                  </svg>
                </button>
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center justify-center rounded-full h-10 w-10 transition duration-500 ease-in-out text-gray-500 hover:bg-gray-300 focus:outline-none"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    className="h-6 w-6 text-gray-600"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    ></path>
                  </svg>
                </button>
                <button
                  type="button"
                  disabled
                  className="inline-flex items-center justify-center ml-4 rounded-full w-10 h-10 transition duration-500 ease-in-out text-white bg-blue-500 hover:bg-blue-400 focus:outline-none"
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
                    className="lucide lucide-send mr-0.5 mt-0.5"
                  >
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function OutGoingMessage({ role, content, timestamp }) {
  return (
    <div className="chat-message self-end">
      <div className="flex items-start justify-end gap-2">
        <div className="flex flex-col space-y-1 text-[12px] max-w-[320px] mx-2 order-1 items-end">
          <div className="flex gap-2 items-center flex-row-reverse">
            <span className="font-semibold text-[14px] text-gray-600 capitalize">
              You
            </span>
            <span className="font-medium text-[12px] text-gray-400 hidden">
              {formatDuration(timestamp)} ago
            </span>
          </div>
          <span className="px-4 py-2 rounded-[8px] inline-block rounded-tr-none bg-blue-600 text-white ">
            {content}
          </span>
        </div>
        <img
          src="https://images.unsplash.com/photo-1549078642-b2ba4bda0cdb?ixlib=rb-1.2.1&amp;ixid=eyJhcHBfaWQiOjEyMDd9&amp;auto=format&amp;fit=facearea&amp;facepad=3&amp;w=144&amp;h=144"
          alt="My profile"
          className="w-[40px] h-[40px] rounded-full order-2 hidden"
        />
      </div>
    </div>
  );
}

function IncomingMessage({ role, content, timestamp }) {
  return (
    <div className="chat-message self-end">
      <div className="flex items-start gap-2">
        <div className="flex flex-col space-y-1 text-[12px] max-w-[320px] mx-2 order-2 items-start">
          <div className="flex gap-2 items-center">
            <span className="font-semibold text-[14px] text-gray-600 capitalize">
              {role}
            </span>
            <span className="font-medium text-[12px] text-gray-400 hidden">
              {formatDuration(timestamp)} ago
            </span>
          </div>
          <span className="px-4 py-2 rounded-[8px] inline-block rounded-tl-none border-gray-300 text-gray-600 border-[1px] shadow-sm">
            {content}
          </span>
        </div>
        <img
          src="https://ik.imagekit.io/vpmuiyu4v/android-chrome-512x512.png?updatedAt=1705051809699"
          alt="My profile"
          className="w-[40px] h-[40px] rounded-full object-contain"
        />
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
