"use client";
import Image from "next/image";
import React, { useState } from "react";

const BargainDetails = ({ showSideProfile }) => {
  return (
    <React.Fragment>
      <div
        className={`bg-white relative h-full ${
          showSideProfile ? "!w-[300px] min-w-[300px] p-6" : "w-0 p-0"
        } overflow-hidden`}
      >
        <div className={`${showSideProfile ? "opacity-100" : "opacity-0"}`}>
          <div className="max-w-md text-center lg:max-w-none lg:col-span-2">
            <img
              className="object-cover w-32 h-32 mx-auto"
              src="https://landingfoliocom.imgix.net/store/collection/clarity-blog/images/sidebar-author/2/author-2.png"
              alt=""
            />
            <p className="mt-8 text-lg font-bold tracking-wide text-gray-900 uppercase">
              Hey, I am Atron Calery 👋
            </p>
            <p className="mt-4 text-sm font-normal leading-6 text-gray-500">
              Lorem ipsum dolor sit amet, cons tetur adipiscing elit. Orci
              commodo, elit sit enim blandit enim sit molestie aana.
            </p>

            <ul className="mt-6 space-y-3">
              <li>
                <a
                  href="#"
                  title=""
                  className="inline-flex items-center justify-center w-full px-6 py-3 text-xs font-semibold tracking-widest text-gray-900 uppercase transition-all duration-200 bg-transparent border border-gray-200 rounded-md hover:bg-gray-900 hover:border-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 hover:text-white"
                  role="button"
                >
                  Github
                </a>
              </li>

              <li>
                <a
                  href="#"
                  title=""
                  className="inline-flex items-center justify-center w-full px-6 py-3 text-xs font-semibold tracking-widest text-gray-900 uppercase transition-all duration-200 bg-transparent border border-gray-200 rounded-md hover:bg-gray-900 hover:border-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 hover:text-white"
                  role="button"
                >
                  Website
                </a>
              </li>

              <li>
                <a
                  href="#"
                  title=""
                  className="inline-flex items-center justify-center w-full px-6 py-3 text-xs font-semibold tracking-widest text-gray-900 uppercase transition-all duration-200 bg-transparent border border-gray-200 rounded-md hover:bg-gray-900 hover:border-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2 hover:text-white"
                  role="button"
                >
                  Instagram
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};

export default BargainDetails;
