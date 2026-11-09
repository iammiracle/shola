"use client";

import React from "react";
import Header from "../landing/header";

export default function FAQs() {
  return (
    <main>
      <Header />
      <section class="py-12 bg-gray-50 sm:py-16 lg:py-20">
        <div class="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div class="text-center">
            <h2 class="text-3xl font-bold text-gray-900 sm:text-4xl xl:text-5xl font-pj">
              Frequently Asked Questions
            </h2>
          </div>

          <div class="max-w-5xl mx-auto mt-10 sm:mt-20">
            <div class="flow-root">
              <div class="-my-8 divide-y divide-gray-200">
                <div class="py-8">
                  <p class="text-2xl font-bold text-gray-900 font-pj">
                    01. What is Bargain & How does it negotiate?
                  </p>
                  <p class="mt-8 text-lg font-normal text-gray-600 font-pj">
                    Bargain is a negotiation chatbot. It uses a smart AI
                    algorithm to engage users in a one-on-one discussion about
                    price on the product page. The quickest way to see what
                    bargain is capable of is negotiating on our{" "}
                    <span className="font-medium">demo</span> page for yourself.
                  </p>
                </div>

                <div class="py-8">
                  <p class="text-2xl font-bold text-gray-900 font-pj">
                    02. How much does Bargain cost?
                  </p>
                  <p class="mt-8 text-lg font-normal text-gray-600 font-pj">
                    Bargain is not free, and we have created a one time plan
                    which is cheap for you to try it out and it is
                    non-refundable.
                  </p>
                </div>

                <div class="py-8">
                  <p class="text-2xl font-bold text-gray-900 font-pj">
                    03. Why would I use Bargain?
                  </p>
                  <p class="mt-8 text-lg font-normal text-gray-600 font-pj">
                    Bargain is a personalised negotiation, a back-and-forth
                    between customers and the user. As well as users getting a
                    personalised deal in a fun and creative way.
                  </p>
                </div>

                <div class="py-8">
                  <p class="text-2xl font-bold text-gray-900 font-pj">
                    04. Does Bargain have to appear on all of my products?
                  </p>
                  <p class="mt-8 text-lg font-normal text-gray-600 font-pj">
                    No, it only shows on the product which has a rule defined
                    and the rule is active.
                  </p>
                </div>

                <div class="py-8">
                  <p class="text-2xl font-bold text-gray-900 font-pj">
                    05. Is there any risk when using Bargain?
                  </p>
                  <p class="mt-8 text-lg font-normal text-gray-600 font-pj">
                    No risk all
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
