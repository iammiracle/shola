import React from "react";

export default function Hero() {
  return (
    <section className="w-full h-[calc(100vh_-_70px)] flex items-center justify-center">
      <div className="ml-auto flex flex-col gap-8">
        <h1 className="text-[#0c0c0d] text-7xl leading-[120%] font-semibold">
          Scale Results. <br />
          Not Workload
        </h1>
        <p className="text-xl text-gray-600 font-medium leading-[150%]">
          Smartbot automates your ad management routine <br /> so that you can
          focus on reaching results, faster
        </p>
        <div className="flex gap-12">
          <button className="py-4 px-8 font-medium text-white text-xl leading-none bg-[#0c0c0d] transition-all ease-in duration-300">
            Try Smartbot - Free
          </button>
          <button className="py-4 px-8 text-xl leading-none font-medium border-[#0c0c0d] transition-all ease-in duration-300 bg-white border-[1px] text-[#0c0c0d]">
            Book Demo
          </button>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <span className="flex items-center gap-1">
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
              className="lucide lucide-check"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            14-day free trial
          </span>
          <span className="flex items-center gap-1">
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
              className="lucide lucide-check"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            No credit card required
          </span>
          <span className="flex items-center gap-1">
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
              className="lucide lucide-check"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            Cancel anytime
          </span>
        </div>
      </div>
      <div className="w-1/2 h-full relative ml-auto">
        <div className="w-[125px] h-[200px] bg-indigo-500 absolute right-[5rem] top-32"></div>
        <div className="w-[400px] h-[160px] bg-blue-600 absolute right-[15rem] top-[10rem]"></div>
        <div className="w-[300px] h-[400px] bg-red-500 absolute right-[37rem] top-[14rem]"></div>
        <div className="w-[450px] h-[300px] bg-yellow-500 absolute right-[7rem] top-[25rem]"></div>
        <div className="w-[300px] h-[200px] bg-purple-500 absolute right-[37rem] top-[40rem]"></div>
      </div>
    </section>
  );
}
