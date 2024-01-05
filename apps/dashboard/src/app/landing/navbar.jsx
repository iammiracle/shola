import React from "react";
import Link from "next/link";

export default function Navbar() {
  return (
    <header className="w-full 2xl:px-[10rem] px-[7.5rem] flex items-center pt-8 justify-between">
      <Link href="/" className="flex items-center gap-3 text-[#0c0c0d]">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="28"
          height="28"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          className="lucide lucide-wand-2"
        >
          <path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z" />
          <path d="m14 7 3 3" />
          <path d="M5 6v4" />
          <path d="M19 14v4" />
          <path d="M10 2v2" />
          <path d="M7 8H3" />
          <path d="M21 16h-4" />
          <path d="M11 3H9" />
        </svg>
        <span className="text-3xl font-semibold">SmartBot</span>
      </Link>

      <div className="flex gap-6 2xl:gap-8 items-center">
        <NavLink
          link="#features"
          text="Product"
          svg={
            <svg
              className="w-2.5 h-2.5 ml-2.5"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 10 6"
            >
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="m1 1 4 4 4-4"
              />
            </svg>
          }
          trigger={() => {
            console.log("trigger");
          }}
        />
        <NavLink
          link="#features"
          text="Resources"
          svg={
            <svg
              className="w-2.5 h-2.5 ml-2.5"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 10 6"
            >
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="m1 1 4 4 4-4"
              />
            </svg>
          }
          trigger={() => {
            console.log("trigger");
          }}
        />
        <NavLink link="#features" text="Experts" />
        <NavLink link="#pricing" text="Pricing" />
        <NavLink link="#pricing" text="Log in" />
        <button className="py-5 font-medium px-12 text-white text-xl leading-none bg-[#0c0c0d] transition-all ease-in duration-300">
          Try for free
        </button>
      </div>
    </header>
  );
}

function NavLink({ link, text, svg, trigger }) {
  return svg ? (
    <button
      id={text}
      className="text-[#0c0c0d] flex items-center font-normal text-[1.2rem] hover:bg-[#c698fd]/30 p-2 rounded-lg px-4 transition-all ease-in duration-300"
    >
      {text}
      {svg}
    </button>
  ) : (
    <Link
      href={link}
      className="text-[#0c0c0d] flex items-center text-[1.2rem] font-normal hover:bg-[#c698fd]/30 p-2 rounded-lg px-4 transition-all ease-in duration-300"
    >
      {text}
    </Link>
  );
}
