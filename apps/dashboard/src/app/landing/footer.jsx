import React from "react";

export default function Footer() {
  return (
    <footer className="w-full justify-center items-center flex-col h-[400px] text-center gap-8 flex bg-[#c698fd]">
      <h2 className="capitalize font-semibold text-6xl text-[#0c0c0d]">
        Get Started with SmartBot Today
      </h2>
      <p className="text-xl">Automate campaign management. Automate growth.</p>
      <div className="flex gap-12 w-full mt-8 justify-center">
        <button className="py-6 w-[280px] font-medium text-white text-xl leading-none bg-[#0c0c0d] transition-all ease-in duration-300">
          Try Smartbot - Free
        </button>
        <button className="py-6 text-xl w-[280px] leading-none font-medium border-[#0c0c0d] transition-all ease-in duration-300 bg-white border-[1px] text-[#0c0c0d]">
          Book Demo
        </button>
      </div>
    </footer>
  );
}
