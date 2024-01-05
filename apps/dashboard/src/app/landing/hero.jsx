import React from "react";

export default function Hero() {
  return (
    <section className="w-full h-[calc(100vh_-_70px)] 2xl:px-48 px-32 flex items-center justify-center pt-16">
      <div className="flex flex-col gap-12">
        <h1 className="text-[#0c0c0d] 2xl:text-8xl text-6xl leading-[120%] font-semibold">
          Scale Results. <br />
          Not Workload
        </h1>
        <p className="2xl:text-2xl text-xl text-gray-600 leading-[170%]">
          Smartbot automates your ad management routine <br /> so that you can
          focus on reaching results, faster
        </p>
        <div className="flex gap-10 w-full justify-between">
          <button className="py-6 px-8 w-[60%] font-medium text-white text-xl leading-none bg-[#0c0c0d] transition-all ease-in duration-300">
            Try Smartbot - Free
          </button>
          <button className="py-6 px-8 w-[40%] text-xl leading-none font-medium border-[#0c0c0d] transition-all ease-in duration-300 bg-white border-[1px] text-[#0c0c0d]">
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
        <div className="w-[125px] h-[200px] 2xl:w-[150px] 2xl:h-[200px] bg-indigo-500 absolute right-[0rem] top-8"></div>
        <div className="w-[300px] h-[160px] 2xl:w-[325px] 2xl:h-[200px] bg-blue-600 absolute right-[10rem] top-[4rem]"></div>
        <div className="w-[250px] h-[300px] 2xl:w-[275px] 2xl:h-[325px] bg-red-500 absolute right-[26rem] top-[8rem]"></div>
        <div className="w-[350px] h-[250px] 2xl:w-[360px] 2xl:h-[275px] bg-yellow-500 absolute right-[2rem] top-[18rem]"></div>
        <div className="w-[250px] h-[100px] 2xl:w-[275px] 2xl:h-[125px] bg-purple-500 absolute right-[26rem] top-[28rem] 2xl:top-[33rem]"></div>
      </div>
    </section>
  );
}
