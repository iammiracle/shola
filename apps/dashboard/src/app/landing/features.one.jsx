import React from "react";

export default function FeaturesOne() {
  return (
    <section className="w-full grid grid-cols-2">
      <CubeOne />
      <CubeTwo />
      <CubeThree />
      <CubeFour />
    </section>
  );
}

function OneCube({ children }) {
  return (
    <div className="w-full h-[800px] border-[2px] border-[#0c0c0d] even:border-l-[0px] last:border-t-[0px] second-last first:border-l-[0px] last:border-r-[0px] second-child flex justify-center items-start flex-col gap-8 pl-16">
      {children}
    </div>
  );
}

function CubeOne() {
  return (
    <OneCube>
      <h2 className="text-[#0c0c0d] font-medium text-7xl leading-[120%]">
        Take Advantage of <br /> our incredibly robust <br /> automations engine
      </h2>
      <ul className="flex flex-col gap-4 text-xl">
        <li className="flex items-center gap-2 text-gray-700">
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
        <li className="flex items-center gap-2 text-gray-600">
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
        <li className="flex items-center gap-2 text-gray-600">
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
      <button className="py-5 px-12 text-white font-medium text-xl leading-none bg-[#0c0c0d] transition-all ease-in duration-300">
        Try Smartbot - Free
      </button>
    </OneCube>
  );
}

function CubeFour() {
  return (
    <OneCube>
      <h2 className="text-[#0c0c0d] font-medium text-7xl leading-[120%]">
        Find Actionable <br /> insights reports for <br /> your clients
      </h2>
      <ul className="flex flex-col gap-4 text-xl">
        <li className="flex items-center gap-2 text-indigo-400">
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
            class="lucide lucide-move-right"
          >
            <path d="M18 8L22 12L18 16" />
            <path d="M2 12H22" />
          </svg>
        </li>
        <li className="flex items-center gap-2 text-gray-600">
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
        <li className="flex items-center gap-2 text-gray-600">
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
      <button className="py-5 px-12 text-white flex items-center gap-2 font-medium text-xl leading-none bg-[#0c0c0d] transition-all ease-in duration-300">
        Learn Automation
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
          class="lucide lucide-move-right"
        >
          <path d="M18 8L22 12L18 16" />
          <path d="M2 12H22" />
        </svg>
      </button>
    </OneCube>
  );
}

function CubeTwo() {
  return (
    <OneCube>
      <div className="w-full h-full relative">
        <div className="w-[200px] h-[300px] bg-indigo-500 absolute right-[5rem] top-16"></div>
        <div className="w-[400px] h-[160px] bg-blue-600 absolute right-[22rem] top-24"></div>
        <div className="w-[400px] h-[350px] bg-red-500 absolute right-[19rem] top-[18rem]"></div>
        <div className="w-[200px] h-[200px] bg-yellow-500 absolute right-[5rem] top-[25rem]"></div>
      </div>
    </OneCube>
  );
}

function CubeThree() {
  return (
    <OneCube>
      <div className="w-full h-full relative">
        <div className="w-[200px] h-[100px] bg-indigo-500 absolute right-[12rem] z-10 top-[18rem]"></div>
        <div className="w-[200px] h-[250px] bg-blue-600 absolute left-8 z-10 top-[15rem]"></div>
        <div className="w-[500px] h-[500px] bg-red-500 absolute left-[40%] -translate-x-1/2 top-1/2 -translate-y-1/2"></div>
        <div className="w-[300px] h-[120px] bg-yellow-500 absolute left-[5rem] bottom-[6rem]"></div>
      </div>
    </OneCube>
  );
}
