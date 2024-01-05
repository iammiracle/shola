import React from "react";

export default function FeaturesTwo() {
  return (
    <section className="w-full bg-black h-screen grid grid-cols-2">
      <div className="flex flex-col gap-8 justify-center pl-16">
        <h2 className="text-white font-medium text-7xl leading-[120%]">
          Create new ads and <br /> ad variants at the <br /> click of a button
          engine
        </h2>
        <ul className="flex flex-col gap-4 text-xl">
          <li className="flex items-center gap-2 text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="lucide lucide-sparkles"
            >
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              <path d="M5 3v4" />
              <path d="M19 17v4" />
              <path d="M3 5h4" />
              <path d="M17 19h4" />
            </svg>
            Optimize and scale ad campaigns
          </li>
          <li className="flex items-center gap-2 text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="lucide lucide-sparkles"
            >
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              <path d="M5 3v4" />
              <path d="M19 17v4" />
              <path d="M3 5h4" />
              <path d="M17 19h4" />
            </svg>
            Make your own metrics using external data
          </li>
          <li className="flex items-center gap-2 text-white">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              class="lucide lucide-sparkles"
            >
              <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
              <path d="M5 3v4" />
              <path d="M19 17v4" />
              <path d="M3 5h4" />
              <path d="M17 19h4" />
            </svg>
            Explore Strageties - pre-build automations
          </li>
        </ul>
        <button className="py-5 px-12 text-black w-max font-medium text-xl leading-none bg-white transition-all ease-in duration-300">
          Try Smartbot - Free
        </button>
      </div>
      <div className="w-full h-full relative">
        <div className="w-[220px] h-[150px] bg-indigo-500 absolute z-10 right-[17rem] top-[12rem]"></div>
        <div className="w-[275px] h-[350px] bg-blue-600 absolute right-[27rem] top-[17rem]"></div>
        <div className="w-[275px] h-[400px] bg-red-500 absolute right-[5rem] bottom-[12rem]"></div>
        <div className="w-[450px] h-[175px] bg-yellow-500 absolute right-[27rem] bottom-[15rem]"></div>
      </div>
    </section>
  );
}
