"use client";

import React from "react";
import Navbar from "./landing/navbar";
import Hero from "./landing/hero";
import Brands from "./landing/brands";
import FeaturesOne from "./landing/features.one";
import FeaturesTwo from "./landing/features.two";
import FeaturesThree from "./landing/features.three";
import Footer from "./landing/footer";

export default function Home() {
  return (
    <div className="overflow-x-hidden bg-gray-50">
      <header className="relative py-4 md:py-6">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="relative flex items-center justify-between">
            <div className="flex-shrink-0">
              <a
                href="#"
                title=""
                className="flex rounded outline-none focus:ring-1 focus:ring-gray-900 focus:ring-offset-2"
              >
                <img
                  className="w-auto h-8"
                  src="https://d33wubrfki0l68.cloudfront.net/682a555ec15382f2c6e7457ca1ef48d8dbb179ac/f8cd3/images/logo.svg"
                  alt=""
                />
              </a>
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
              <a
                href="#"
                title=""
                className="text-base font-medium text-gray-900 transition-all duration-200 rounded focus:outline-none font-pj hover:text-opacity-50 focus:ring-1 focus:ring-gray-900 focus:ring-offset-2"
              >
                {" "}
                Features{" "}
              </a>

              <a
                href="#"
                title=""
                className="text-base font-medium text-gray-900 transition-all duration-200 rounded focus:outline-none font-pj hover:text-opacity-50 focus:ring-1 focus:ring-gray-900 focus:ring-offset-2"
              >
                {" "}
                Pricing{" "}
              </a>

              {/* <a href="#" title="" className="text-base font-medium text-gray-900 transition-all duration-200 rounded focus:outline-none font-pj hover:text-opacity-50 focus:ring-1 focus:ring-gray-900 focus:ring-offset-2"> Community Groups </a> */}

              <a
                href="#"
                title=""
                className="text-base font-medium text-gray-900 transition-all duration-200 rounded focus:outline-none font-pj hover:text-opacity-50 focus:ring-1 focus:ring-gray-900 focus:ring-offset-2"
              >
                {" "}
                Support{" "}
              </a>
            </div>

            <div className="hidden lg:flex lg:items-center lg:justify-center lg:space-x-10">
              <a
                href="#"
                title=""
                className="text-base font-medium text-gray-900 transition-all duration-200 rounded focus:outline-none font-pj hover:text-opacity-50 focus:ring-1 focus:ring-gray-900 focus:ring-offset-2"
              >
                {" "}
                Login{" "}
              </a>

              <a
                href="#"
                title=""
                className="inline-flex items-center justify-center w-full px-8 py-3 text-lg font-bold text-white transition-all duration-200 bg-gray-900 border-2 border-transparent sm:w-auto rounded-xl font-pj hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
                // className="px-5 py-2 text-base font-semibold leading-7 text-gray-900 transition-all duration-200 bg-transparent border border-gray-900 rounded-xl font-pj focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:bg-gray-900 hover:text-white focus:bg-gray-900 focus:text-white"
                role="button"
              >
                Try for Free
              </a>
            </div>
          </div>
        </div>
      </header>

      <section className="pt-12 bg-gray-50 sm:pt-16">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            {/* <p className="inline-flex px-4 py-2 text-base text-gray-900 border border-gray-500 rounded-full font-pj">Made by Developers, for Developers</p> */}

            <p
              className="mt-5 text-4xl font-bold leading-tight text-gray-900 sm:leading-tight sm:text-5xl lg:text-6xl lg:leading-tight font-pj"
              style={{ lineHeight: "inherit" }}
            >
              Win-Win Negotiation for
              {/* more margins */}
              {/* more sales */}
              <span className="relative inline-flex sm:inline">
                <span className="bg-gradient-to-r from-[#44BCFF] via-[#FF44EC] to-[#FF675E] blur-lg filter opacity-30 w-full h-full absolute inset-0"></span>
                <span className="relative"> better deals. </span>
              </span>
            </p>

            <div className="px-8 sm:items-center sm:justify-center sm:px-0 sm:space-x-5 sm:flex mt-9">
              <a
                href="#"
                title=""
                className="inline-flex items-center justify-center w-full px-8 py-3 text-lg font-bold text-white transition-all duration-200 bg-gray-900 border-2 border-transparent sm:w-auto rounded-xl font-pj hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
                role="button"
              >
                Seal Bigger Deals
              </a>

              <a
                href="#"
                title=""
                className="inline-flex items-center justify-center w-full px-6 py-3 mt-4 text-lg font-bold text-gray-900 transition-all duration-200 border-2 border-gray-400 sm:w-auto sm:mt-0 rounded-xl font-pj focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:bg-gray-900 focus:bg-gray-900 hover:text-white focus:text-white hover:border-gray-900 focus:border-gray-900"
                role="button"
              >
                <svg
                  className="w-5 h-5 mr-2"
                  viewBox="0 0 18 18"
                  fill="none"
                  stroke="currentColor"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M8.18003 13.4261C6.8586 14.3918 5 13.448 5 11.8113V5.43865C5 3.80198 6.8586 2.85821 8.18003 3.82387L12.5403 7.01022C13.6336 7.80916 13.6336 9.44084 12.5403 10.2398L8.18003 13.4261Z"
                    strokeWidth="2"
                    strokeMiterlimit="10"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Watch bargain demo
              </a>
            </div>

            <p className="mt-8 text-base text-gray-500 font-inter">
              30 Days free trial · No credit card required
            </p>
          </div>
        </div>

        <div className="pb-12 bg-white">
          <div className="relative">
            <div className="absolute inset-0 h-2/3 bg-gray-50"></div>
            <div className="relative mx-auto">
              <div className="lg:max-w-6xl lg:mx-auto">
                <img
                  className="transform scale-110"
                  src="https://cdn.rareblocks.xyz/collection/clarity/images/hero/2/illustration.png"
                  alt=""
                />
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="py-12 bg-white sm:py-16 lg:py-20 xl:py-24">
        <div className="px-4 mx-auto sm:px-6 lg:px-8 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-8 lg:gap-x-16 xl:gap-x-24 gap-y-12">
            <div className="lg:col-span-5 xl:pr-24">
              <div className="max-w-lg lg:max-w-none">
                <span className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-600 rounded-xl bg-blue-50">
                  CLOSE MORE DEALS FASTER
                </span>
                {/* <p className="text-base font-semibold text-gray-500">CLOSE MORE DEALS FASTER</p> */}
                <h2
                  className="mt-6 text-3xl font-semibold tracking-tight text-gray-900 lg:mt-8 sm:text-4xl lg:text-5xl"
                  style={{ lineHeight: "inherit" }}
                >
                  Control Discounting and increase Conversion!
                </h2>
                <p className="mt-4 text-base font-normal leading-7 text-gray-600 lg:text-lg lg:pr-24 lg:mt-6 lg:leading-8">
                  Bargain empowers you to provide personalized e-commerce
                  negotiations for each customer, creating a memorable and
                  engaging shopping experience.
                </p>
              </div>

              <div className="grid grid-cols-1 pt-8 mt-8 border-t border-gray-200 sm:grid-cols-2 md:mt-16 xl:mt-24 gap-x-16 gap-y-8">
                <h3 className="text-lg font-medium text-gray-900">
                  Take control of discounting, increase conversions and clear
                  stock.
                </h3>

                <h3 className="text-lg font-medium text-gray-900">
                  Close more deals faster, with better margins and higher
                  conversion rates.
                </h3>
              </div>

              <div className="mt-12">
                <a
                  href="#"
                  title=""
                  className="inline-flex items-center text-sm font-semibold text-blue-600 transition-all duration-200 group hover:text-blue-800 hover:underline"
                >
                  Start using Bargain
                  <svg
                    className="w-5 h-5 ml-1 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all duration-200"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <line x1="7" y1="17" x2="17" y2="7"></line>
                    <polyline points="7 7 17 7 17 17"></polyline>
                  </svg>
                </a>
              </div>
            </div>

            <div className="lg:col-span-3">
              <img
                className="w-full xl:h-full xl:object-cover rounded-3xl"
                src="https://landingfoliocom.imgix.net/store/collection/saasui/images/features/2/feature-2.svg"
                alt=""
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-12 bg-gray-50 sm:py-16 lg:py-20">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center">
              {/* <div className="inline-flex items-center justify-center text-lg bg-gray-900 rounded-full w-9 h-9">🔥</div> */}
              <h2 className="ml-3 text-4xl font-bold text-gray-900 font-pj">
                Pricing
              </h2>
            </div>
            {/* <p className="mt-4 text-base font-medium text-gray-600 font-pj">No ads. No trials. No commitments.</p> */}
          </div>

          <div className="relative max-w-sm mx-auto mt-8 md:mt-12 md:max-w-3xl">
            <div className="absolute -inset-4">
              <div
                className="w-full h-full mx-auto opacity-30 blur-lg filter"
                style={{
                  background:
                    "linear-gradient(90deg, #44ff9a -0.55%, #44b0ff 22.86%, #8b44ff 48.36%, #ff6644 73.33%, #ebff70 99.34%)",
                }}
              ></div>
            </div>

            <div className="relative overflow-hidden bg-white border border-gray-200 rounded-2xl">
              <div className="p-6 md:px-10 md:py-9">
                <div className="grid items-center grid-cols-1 md:grid-cols-7 gap-y-9 md:gap-y-0">
                  <div className="md:col-span-3 xl:pr-2 space-y-9">
                    <div className="flex items-center">
                      <div className="inline-flex items-center justify-center flex-shrink-0 w-10 h-10 bg-white border border-gray-200 rounded-full">
                        <svg
                          className="w-5 h-5 text-gray-900"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z"
                          />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-lg font-bold text-gray-900 font-pj">
                          Checkout Handshake
                        </p>
                        <p className="mt-1 text-sm font-normal text-gray-600 font-pj">
                          From chatting to Checkout.{" "}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="inline-flex items-center justify-center flex-shrink-0 w-10 h-10 bg-white border border-gray-200 rounded-full">
                        <svg
                          className="w-5 h-5 text-gray-900"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5"
                          />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-lg font-bold text-gray-900 font-pj">
                          Customizable Button
                        </p>
                        <p className="mt-1 text-sm font-normal text-gray-600 font-pj">
                          Customize button for your brand.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="inline-flex items-center justify-center flex-shrink-0 w-10 h-10 bg-white border border-gray-200 rounded-full">
                        <svg
                          className="w-5 h-5 text-gray-900"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                          />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-lg font-bold text-gray-900 font-pj">
                          Live Chat
                        </p>
                        <p className="mt-1 text-sm font-normal text-gray-600 font-pj">
                          Realtime negotiations.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="hidden md:block">
                      <svg
                        className="w-4 h-auto mx-auto text-gray-300"
                        viewBox="0 0 16 172"
                        fill="none"
                        stroke="currentColor"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 11)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 46)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 81)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 116)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 151)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 18)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 53)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 88)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 123)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 158)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 25)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 60)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 95)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 130)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 165)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 32)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 67)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 102)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 137)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 172)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 39)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 74)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 109)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.83205 -0.5547 -0.5547 0.83205 15 144)"
                        />
                      </svg>
                    </div>

                    <div className="block md:hidden">
                      <svg
                        className="w-auto h-4 mx-auto text-gray-300"
                        viewBox="0 0 172 16"
                        fill="none"
                        stroke="currentColor"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 11 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 46 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 81 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 116 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 151 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 18 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 53 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 88 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 123 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 158 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 25 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 60 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 95 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 130 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 165 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 32 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 67 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 102 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 137 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 172 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 39 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 74 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 109 1)"
                        />
                        <line
                          y1="-0.5"
                          x2="18.0278"
                          y2="-0.5"
                          transform="matrix(-0.5547 0.83205 0.83205 0.5547 144 1)"
                        />
                      </svg>
                    </div>
                  </div>

                  <div className="md:col-span-3 xl:pl-2 space-y-9">
                    <div className="flex items-center">
                      <div className="inline-flex items-center justify-center flex-shrink-0 w-10 h-10 bg-white border border-gray-200 rounded-full">
                        <svg
                          className="w-5 h-5 text-gray-900"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                          />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-lg font-bold text-gray-900 font-pj">
                          Unlimited Negotiations
                        </p>
                        <p className="mt-1 text-sm font-normal text-gray-600 font-pj">
                          No restrictions on negotiations.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="inline-flex items-center justify-center flex-shrink-0 w-10 h-10 bg-white border border-gray-200 rounded-full">
                        <svg
                          className="w-5 h-5 text-gray-900"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"
                          />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-lg font-bold text-gray-900 font-pj">
                          Basic Dashboard
                        </p>
                        <p className="mt-1 text-sm font-normal text-gray-600 font-pj">
                          Easy to use dashboard.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="inline-flex items-center justify-center flex-shrink-0 w-10 h-10 bg-white border border-gray-200 rounded-full">
                        <svg
                          className="w-5 h-5 text-gray-900"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                          />
                        </svg>
                      </div>
                      <div className="ml-4">
                        <p className="text-lg font-bold text-gray-900 font-pj">
                          Share Information
                        </p>
                        <p className="mt-1 text-sm font-normal text-gray-600 font-pj">
                          Review your negotiation chats.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-base font-medium text-gray-600 font-pj">
              All our features are available to all users
            </p>

            <div className="flex items-end justify-center mt-10">
              <p className="text-lg font-bold text-gray-400 font-pj">$</p>
              <p className="text-6xl font-bold text-gray-900 font-pj">39</p>
              <p className="text-lg font-bold text-gray-400 font-pj">/month</p>
            </div>

            <a
              href="#"
              title=""
              className="relative inline-flex items-center justify-center px-8 py-3.5 text-base font-bold text-white transition-all duration-200 bg-gray-900 border border-transparent mt-9 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 font-pj hover:bg-opacity-90 rounded-xl"
              role="button"
            >
              Get started for $39 only
            </a>

            <p className="mt-4 text-sm font-normal text-gray-600 font-pj">
              30 Days free trial · No credit card required
            </p>
          </div>
        </div>
      </section>
      <footer className="py-12 bg-white sm:py-16 lg:py-20">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <img
            className="w-auto h-8 mx-auto"
            src="https://cdn.rareblocks.xyz/collection/clarity/images/logo.svg"
            alt=""
          />

          {/* <ul className="flex flex-wrap items-center justify-center space-x-12 md:space-x-16 mt-14">
            <li>
                <a href="#" title="" className="inline-flex text-lg font-medium text-gray-900 transition-all duration-200 transform font-pj hover:-translate-y-1 hover:text-gray-600"> About </a>
            </li>

            <li>
                <a href="#" title="" className="inline-flex text-lg font-medium text-gray-900 transition-all duration-200 transform font-pj hover:-translate-y-1 hover:text-gray-600"> Features </a>
            </li>

            <li>
                <a href="#" title="" className="inline-flex text-lg font-medium text-gray-900 transition-all duration-200 transform font-pj hover:-translate-y-1 hover:text-gray-600"> Works </a>
            </li>

            <li>
                <a href="#" title="" className="inline-flex mt-8 -ml-12 text-lg font-medium text-gray-900 transition-all duration-200 transform font-pj hover:-translate-y-1 hover:text-gray-600 sm:ml-0 sm:mt-0"> Support </a>
            </li>

            <li>
                <a href="#" title="" className="inline-flex mt-8 text-lg font-medium text-gray-900 transition-all duration-200 transform font-pj hover:-translate-y-1 hover:text-gray-600 sm:mt-0"> Help </a>
            </li>
        </ul> */}

          <div className="mt-12">
            <svg
              className="w-auto h-4 mx-auto text-gray-300"
              viewBox="0 0 172 16"
              fill="none"
              stroke="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 11 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 46 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 81 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 116 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 151 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 18 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 53 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 88 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 123 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 158 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 25 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 60 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 95 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 130 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 165 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 32 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 67 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 102 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 137 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 172 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 39 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 74 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 109 1)"
              />
              <line
                y1="-0.5"
                x2="18.0278"
                y2="-0.5"
                transform="matrix(-0.5547 0.83205 0.83205 0.5547 144 1)"
              />
            </svg>
          </div>

          <ul className="flex items-center justify-center mt-12 space-x-3">
            <li>
              <a
                href="#"
                target="_blank"
                title=""
                className="inline-flex items-center justify-center w-10 h-10 text-gray-900 transition-all duration-200 rounded-full hover:bg-gray-100 focus:outline-none focus:bg-gray-200 focus:ring-2 focus:ring-offset-2 focus:ring-gray-200"
                rel="noopener"
              >
                <svg
                  className="w-6 h-6"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M19.633 7.997c.013.175.013.349.013.523 0 5.325-4.053 11.461-11.46 11.461-2.282 0-4.402-.661-6.186-1.809.324.037.636.05.973.05a8.07 8.07 0 0 0 5.001-1.721 4.036 4.036 0 0 1-3.767-2.793c.249.037.499.062.761.062.361 0 .724-.05 1.061-.137a4.027 4.027 0 0 1-3.23-3.953v-.05c.537.299 1.16.486 1.82.511a4.022 4.022 0 0 1-1.796-3.354c0-.748.199-1.434.548-2.032a11.457 11.457 0 0 0 8.306 4.215c-.062-.3-.1-.611-.1-.923a4.026 4.026 0 0 1 4.028-4.028c1.16 0 2.207.486 2.943 1.272a7.957 7.957 0 0 0 2.556-.973 4.02 4.02 0 0 1-1.771 2.22 8.073 8.073 0 0 0 2.319-.624 8.645 8.645 0 0 1-2.019 2.083z"></path>
                </svg>
              </a>
            </li>

            <li>
              <a
                href="#"
                target="_blank"
                title=""
                className="inline-flex items-center justify-center w-10 h-10 text-gray-900 transition-all duration-200 rounded-full hover:bg-gray-100 focus:outline-none focus:bg-gray-200 focus:ring-2 focus:ring-offset-2 focus:ring-gray-200"
                rel="noopener"
              >
                <svg
                  className="w-6 h-6"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M13.397 20.997v-8.196h2.765l.411-3.209h-3.176V7.548c0-.926.258-1.56 1.587-1.56h1.684V3.127A22.336 22.336 0 0 0 14.201 3c-2.444 0-4.122 1.492-4.122 4.231v2.355H7.332v3.209h2.753v8.202h3.312z"></path>
                </svg>
              </a>
            </li>

            <li>
              <a
                href="#"
                target="_blank"
                title=""
                className="inline-flex items-center justify-center w-10 h-10 text-gray-900 transition-all duration-200 rounded-full hover:bg-gray-100 focus:outline-none focus:bg-gray-200 focus:ring-2 focus:ring-offset-2 focus:ring-gray-200"
                rel="noopener"
              >
                <svg
                  className="w-6 h-6"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M11.999 7.377a4.623 4.623 0 1 0 0 9.248 4.623 4.623 0 0 0 0-9.248zm0 7.627a3.004 3.004 0 1 1 0-6.008 3.004 3.004 0 0 1 0 6.008z"></path>
                  <circle cx="16.806" cy="7.207" r="1.078"></circle>
                  <path d="M20.533 6.111A4.605 4.605 0 0 0 17.9 3.479a6.606 6.606 0 0 0-2.186-.42c-.963-.042-1.268-.054-3.71-.054s-2.755 0-3.71.054a6.554 6.554 0 0 0-2.184.42 4.6 4.6 0 0 0-2.633 2.632 6.585 6.585 0 0 0-.419 2.186c-.043.962-.056 1.267-.056 3.71 0 2.442 0 2.753.056 3.71.015.748.156 1.486.419 2.187a4.61 4.61 0 0 0 2.634 2.632 6.584 6.584 0 0 0 2.185.45c.963.042 1.268.055 3.71.055s2.755 0 3.71-.055a6.615 6.615 0 0 0 2.186-.419 4.613 4.613 0 0 0 2.633-2.633c.263-.7.404-1.438.419-2.186.043-.962.056-1.267.056-3.71s0-2.753-.056-3.71a6.581 6.581 0 0 0-.421-2.217zm-1.218 9.532a5.043 5.043 0 0 1-.311 1.688 2.987 2.987 0 0 1-1.712 1.711 4.985 4.985 0 0 1-1.67.311c-.95.044-1.218.055-3.654.055-2.438 0-2.687 0-3.655-.055a4.96 4.96 0 0 1-1.669-.311 2.985 2.985 0 0 1-1.719-1.711 5.08 5.08 0 0 1-.311-1.669c-.043-.95-.053-1.218-.053-3.654 0-2.437 0-2.686.053-3.655a5.038 5.038 0 0 1 .311-1.687c.305-.789.93-1.41 1.719-1.712a5.01 5.01 0 0 1 1.669-.311c.951-.043 1.218-.055 3.655-.055s2.687 0 3.654.055a4.96 4.96 0 0 1 1.67.311 2.991 2.991 0 0 1 1.712 1.712 5.08 5.08 0 0 1 .311 1.669c.043.951.054 1.218.054 3.655 0 2.436 0 2.698-.043 3.654h-.011z"></path>
                </svg>
              </a>
            </li>

            <li>
              <a
                href="#"
                target="_blank"
                title=""
                className="inline-flex items-center justify-center w-10 h-10 text-gray-900 transition-all duration-200 rounded-full hover:bg-gray-100 focus:outline-none focus:bg-gray-200 focus:ring-2 focus:ring-offset-2 focus:ring-gray-200"
                rel="noopener"
              >
                <svg
                  className="w-6 h-6"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path
                    fill-rule="evenodd"
                    clip-rule="evenodd"
                    d="M12.026 2c-5.509 0-9.974 4.465-9.974 9.974 0 4.406 2.857 8.145 6.821 9.465.499.09.679-.217.679-.481 0-.237-.008-.865-.011-1.696-2.775.602-3.361-1.338-3.361-1.338-.452-1.152-1.107-1.459-1.107-1.459-.905-.619.069-.605.069-.605 1.002.07 1.527 1.028 1.527 1.028.89 1.524 2.336 1.084 2.902.829.091-.645.351-1.085.635-1.334-2.214-.251-4.542-1.107-4.542-4.93 0-1.087.389-1.979 1.024-2.675-.101-.253-.446-1.268.099-2.64 0 0 .837-.269 2.742 1.021a9.582 9.582 0 0 1 2.496-.336 9.554 9.554 0 0 1 2.496.336c1.906-1.291 2.742-1.021 2.742-1.021.545 1.372.203 2.387.099 2.64.64.696 1.024 1.587 1.024 2.675 0 3.833-2.33 4.675-4.552 4.922.355.308.675.916.675 1.846 0 1.334-.012 2.41-.012 2.737 0 .267.178.577.687.479C19.146 20.115 22 16.379 22 11.974 22 6.465 17.535 2 12.026 2z"
                  ></path>
                </svg>
              </a>
            </li>
          </ul>

          <p className="text-base font-normal text-center text-gray-600 mt-7 font-pj">
            © Copyright 2024, All Rights Reserved
          </p>
        </div>
      </footer>
    </div>
  );
}
