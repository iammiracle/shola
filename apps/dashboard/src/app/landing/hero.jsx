import React from "react";

export default function Hero() {
  return (
    <section className="w-full h-[calc(100vh_-_70px)] 2xl:px-48 px-32 flex items-center justify-center pt-16">
      <div className="flex flex-col gap-12">
        <h1 className="text-[#0c0c0d] 2xl:text-8xl text-6xl leading-[120%] font-semibold">
          Control Discounting <br />
          Multiply Earnings
          {/* Seal Bigger Deals */}
          {/* Increase Conversion */}
        </h1>
        <p className="2xl:text-2xl text-xl text-gray-600 leading-[170%]">
          Smartbot automates your ad management routine <br /> so that you can
          focus on reaching results, faster
        </p>
        <div className="flex gap-7 w-full justify-between">
          <button className="py-5 px-8 w-[60%] font-medium text-white text-xl leading-none bg-[#0c0c0d] transition-all ease-in duration-300">
            Try Smartbot - Free
          </button>
          <button className="py-5 px-8 w-[40%] text-xl leading-none font-medium border-[#0c0c0d] transition-all ease-in duration-300 bg-white border-[1px] text-[#0c0c0d]">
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
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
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
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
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
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-check"
            >
              <path d="M20 6 9 17l-5-5" />
            </svg>
            Cancel anytime
          </span>
        </div>
      </div>
      <div className="md:w-1/2 h-full flex justify-end items-center">
        <img src="https://assets-global.website-files.com/64f553f85bb72ff5c7080cc2/64f56e932ee859647d59efba_Chatbot.jpg" className="max-w-xs md:max-w-md lg:max-w-lg xl:max-w-xl"/>
      </div>
    </section>
  );
}
