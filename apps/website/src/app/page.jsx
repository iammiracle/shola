/* eslint-disable @next/next/no-img-element */
"use client";
import Link from "next/link";
import Image from "next/image";
import React, { useState, useEffect } from "react";

import { motion } from "framer-motion";

const texts = ["better deals.", "more margins.", "more sales."];

export default function Home() {
  const [activeText, setActiveText] = useState(texts[0]);

  const [iterationsDone, setIterationsDone] = useState(0);

  useEffect(() => {
    const changingText = document.getElementById("changingText");

    console.log(changingText?.textContent);

    const showNextText = () => {
      if (changingText && changingText.textContent === texts[0]) {
        setTimeout(() => {
          setActiveText(texts[1]);
        }, 5000);
      } else if (changingText && changingText.textContent === texts[1]) {
        setTimeout(() => {
          setActiveText(texts[2]);
          setIterationsDone(iterationsDone + 1);
        }, 5000);
      } else if (changingText && changingText.textContent === texts[2]) {
        setTimeout(() => {
          setActiveText(texts[0]);
        }, 5000);
      }
    };

    if (iterationsDone < 3) {
      showNextText();
    }
  }, [activeText]);

  return (
    <div className="overflow-x-hidden bg-gray-50">
      <style key={activeText}>
        {`
        @keyframes typing {
  from {
    width: 0;
  }

  to {
  width: ${
    activeText === texts[0] ? "100%" : activeText === texts[1] ? "100%" : "100%"
  };
  }
}
      `}
      </style>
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
                href="#features"
                className="text-base font-medium text-gray-900 transition-all duration-200 rounded font-pj hover:text-opacity-50"
              >
                Features
              </Link>

              <Link
                href="#pricing"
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
            </div>

            <div className="hidden lg:flex lg:items-center lg:justify-center lg:space-x-10">
              <Link
                href="#"
                className="text-base font-medium text-gray-900 transition-all duration-200 rounded font-pj hover:text-opacity-50"
              >
                Login
              </Link>

              <button
                className="inline-flex linkAsBtn items-center justify-center w-full px-8 py-3 text-lg font-bold text-white transition-all duration-200 bg-gray-900 border-2 border-transparent sm:w-auto rounded-xl font-pj hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
                role="button"
              >
                Try for Free
              </button>
            </div>
          </div>
        </div>
      </header>
      <section className="pt-12 bg-gray-50 sm:pt-16">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <p
              className="mt-5 text-4xl font-bold leading-tight text-gray-900 sm:leading-tight sm:text-5xl lg:text-6xl lg:leading-tight font-pj"
              style={{ lineHeight: "inherit" }}
            >
              Win-Win Negotiation for{" "}
              <span className="relative inline-flex">
                <span className="bg-gradient-to-r from-[#44BCFF] via-[#FF44EC] to-[#FF675E] blur-lg filter opacity-30 w-full h-full absolute inset-0"></span>
                <span
                  className="typing hpc-underlined__text text-center block"
                  id="changingText"
                  key={activeText}
                >
                  {activeText}
                </span>
                <span
                  className="hpc-caret md:block hidden hpc-caret--show hpc-caret--blink ml-1"
                  id="hpc_caret"
                ></span>
              </span>
            </p>

            <div className="px-8 sm:items-center sm:justify-center sm:px-0 sm:space-x-5 sm:flex mt-9">
              <button
                className="inline-flex linkAsBtn items-center justify-center w-full px-8 py-3 text-lg font-bold text-white transition-all duration-200 bg-gray-900 border-2 border-transparent sm:w-auto rounded-xl font-pj hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900"
                role="button"
              >
                Seal Bigger Deals
              </button>

              <button
                className="inline-flex linkAsBtn items-center justify-center w-full px-6 py-3 mt-4 text-lg font-bold text-gray-900 transition-all duration-200 border-2 border-gray-400 sm:w-auto sm:mt-0 rounded-xl font-pj focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 hover:bg-gray-900 focus:bg-gray-900 hover:text-white focus:text-white hover:border-gray-900 focus:border-gray-900"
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
              </button>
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
              <motion.div
                initial={{ y: 30, scale: 1 }}
                whileInView={{ y: 0, scale: 1.05 }}
                transition={{ ease: "easeOut", duration: 0.5 }}
                viewport={{ amount: 1, once: true }}
                className="lg:max-w-6xl lg:mx-auto relative w-full px-4 mx-auto sm:px-6 lg:px-8 h-[600px]"
              >
                <Image
                  className="object-cover object-center w-full h-full rounded-3xl"
                  fill
                  priority
                  quality={100}
                  src="https://cdn.rareblocks.xyz/collection/clarity/images/hero/2/illustration.png"
                  alt="Bargain Hero"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </motion.div>
            </div>
          </div>
        </div>
      </section>
      <section
        id="features"
        className="py-12 bg-white sm:py-16 lg:py-20 xl:py-24"
      >
        <div className="px-4 mx-auto sm:px-6 lg:px-8 max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-8 lg:gap-x-16 xl:gap-x-24 gap-y-12">
            <div className="lg:col-span-5 xl:pr-24">
              <div className="max-w-lg lg:max-w-none">
                <span className="inline-flex items-center px-3 py-2 text-sm font-medium text-blue-600 rounded-xl bg-blue-50">
                  CLOSE MORE DEALS FASTER
                </span>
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
                <Link
                  href="#"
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
                </Link>
              </div>
            </div>

            <div className="lg:col-span-3 overflow-hidden rounded-3xl relative">
              <Image
                fill
                className="w-full xl:h-full xl:object-cover rounded-3xl hover:scale-105 overflow-hidden transition-all ease-in duration-300"
                src="https://landingfoliocom.imgix.net/store/collection/saasui/images/features/2/feature-2.svg"
                alt=""
              />
            </div>
          </div>
        </div>
      </section>
      <section id="pricing" className="py-12 bg-gray-50 sm:py-16 lg:py-20">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center">
              <h2 className="ml-3 text-4xl font-bold text-gray-900 font-pj">
                Pricing
              </h2>
            </div>
          </div>

          <motion.div
            initial={{ y: 30 }}
            whileInView={{ y: 0 }}
            transition={{ ease: "easeIn", duration: 0.5 }}
            viewport={{ amount: 1, once: false }}
            className="relative max-w-sm mx-auto mt-8 md:mt-12 md:max-w-3xl"
          >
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
          </motion.div>

          <div className="mt-8 text-center">
            <p className="text-base font-medium text-gray-600 font-pj">
              All our features are available to all users
            </p>

            <div className="flex items-end justify-center mt-10">
              <p className="text-lg font-bold text-gray-400 font-pj">$</p>
              <p className="text-6xl font-bold text-gray-900 font-pj">39</p>
              <p className="text-lg font-bold text-gray-500 font-pj">/month</p>
            </div>

            <button
              className="relative inline-flex linkAsBtn items-center justify-center px-8 py-3.5 text-base font-bold text-white transition-all duration-200 bg-gray-900 border border-transparent mt-9 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-900 font-pj hover:bg-opacity-90 rounded-xl"
              role="button"
            >
              Get started for $39 only
            </button>

            <p className="mt-4 text-sm font-normal text-gray-600 font-pj">
              30 Days free trial · No credit card required
            </p>
          </div>
        </div>
      </section>
      <footer className="py-12 bg-white sm:py-16 lg:py-20 lg:pb-4">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <Link href="/" title="Go home">
            <img
              height={56}
              width={162}
              className="w-auto h-14 mx-auto"
              src="/bargain.png"
              alt=""
            />
          </Link>

          <div className="mt-4">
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

          <p className="text-base font-normal text-center text-gray-600 mt-4 font-pj">
            © Copyright 2024, All Rights Reserved
          </p>
        </div>
      </footer>
    </div>
  );
}
