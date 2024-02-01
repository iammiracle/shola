/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import React from "react";

export default function Header() {
  return (
    <header className="relative py-4 md:py-6">
      <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
        <div className="relative flex items-center justify-between">
          <div className="flex-shrink-0">
            <Link
              href="/"
              className="flex rounded outline-none"
              title="Go home"
            >
              <img
                className="w-auto h-8"
                height={32}
                width={92}
                src="/bargain.png"
                alt=""
              />
            </Link>
          </div>

          <div className="flex lg:hidden">
            <button type="button" className="text-gray-900">
              <svg
                className="w-7 h-7"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="1.5"
                  d="M4 6h16M4 12h16M4 18h16"
                ></path>
              </svg>
            </button>
          </div>

          <div className="hidden lg:absolute lg:inset-y-0 lg:flex lg:items-center lg:justify-center lg:space-x-12 lg:-translate-x-1/2 lg:left-1/2">
            <Link
              href="/#features"
              className="text-base font-medium text-gray-900 transition-all duration-200 rounded font-pj hover:text-opacity-50"
            >
              Features
            </Link>

            <Link
              href="/#pricing"
              className="text-base font-medium text-gray-900 transition-all duration-200 rounded font-pj hover:text-opacity-50"
            >
              Pricing
            </Link>

            <Link
              href="/"
              className="text-base font-medium text-gray-900 transition-all duration-200 rounded font-pj hover:text-opacity-50"
            >
              Support
            </Link>
            <Link
              href="/faq"
              className="text-base font-medium text-gray-900 transition-all duration-200 rounded font-pj hover:text-opacity-50"
            >
              FAQs
            </Link>
            <Link
              href="/privacy-policy"
              className="text-base font-medium text-gray-900 transition-all duration-200 rounded font-pj hover:text-opacity-50"
            >
              Privacy Policy
            </Link>
          </div>

          <div className="hidden lg:flex lg:items-center lg:justify-center lg:space-x-10">
            <a
              href="https://app.trybargain.co/auth/login"
              className="text-base font-medium text-gray-900 transition-all duration-200 rounded font-pj hover:text-opacity-50"
            >
              Login
            </a>

            <a
              href="https://app.trybargain.co/auth/login"
              className="inline-flex linkAsBtn items-center justify-center w-full px-8 py-3 text-lg font-bold text-white transition-all duration-200 bg-gray-900 border-2 border-transparent sm:w-auto rounded-xl font-pj hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
            >
              Try for Free
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
