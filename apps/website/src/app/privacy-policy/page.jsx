/* eslint-disable @next/next/no-img-element */
"use client";

import React from "react";
import Header from "../landing/header";

export default function PrivacyPolicy() {
  return (
    <main className="w-full">
      <Header />
      <section class="py-12 bg-white sm:py-16 lg:py-20">
        <div class="px-4 mx-auto sm:px-6 lg:px-8 max-w-7xl">
          <div class="max-w-5xl mx-auto">
            <div class="max-w-3xl mx-auto">
              <h1 class="mt-6 text-4xl font-bold w-full text-center text-gray-900 sm:text-5xl">
                Privacy Policy
              </h1>
            </div>

            <div class="mt-12 sm:mt-16 aspect-w-16 aspect-h-9 lg:aspect-h-6">
              <img
                class="object-cover w-full h-full"
                src="https://landingfoliocom.imgix.net/store/collection/clarity-blog/images/blog-content/3/cover.png"
                alt=""
              />
            </div>

            <div class="grid grid-cols-1 mt-12 sm:mt-16 lg:grid-cols-12 lg:gap-x-16 gap-y-8">
              <div class="lg:col-span-5 hidden">
                <p class="text-lg font-bold text-gray-900 lg:text-xl">
                  Tincidunt magnis eu, vitae dictumst comm odo dolor in. Aen ean
                  dict umst risus pos uere a at id fermen tum nibh. Luctus nunc
                  bibendum duis egestas scelerisque.
                </p>
              </div>

              <article class="prose lg:col-span-12 prose-blockquote:border-none prose-blockquote:text-lg prose-blockquote:bg-gray-100 prose-blockquote:leading-7 prose-blockquote:font-medium prose-blockquote:text-gray-900 prose-blockquote:px-8 prose-blockquote:py-5">
                <p>
                  Welcome to our Privacy Policy, outlining how Bargain bot
                  (&apos;Bot&apos; or &apos;we&apos;) gathers, uses, and shares
                  your Personal Information when you engage with or make
                  purchases through the Bot.
                </p>
                <h2>Collection of Personal Information</h2>
                <p>
                  Upon your Bot trigger, we currently don&apos;t gather specific
                  data regarding your device, we only gather Bot interactions,
                  and essential purchase-related details. Additionally, when you
                  reach out to us for customer support, we may collect further
                  information. In this Privacy Policy, &apos;Personal
                  Information&apos; refers to any data that can uniquely
                  identify an individual, including the details listed below.
                  Review the list to understand what Personal Information we
                  collect and the reasons behind it.&quot;
                </p>
                <h3>Collection of Personal Information</h3>
                <ul>
                  <li>
                    We get conversations between your customers and the bot,
                    which will help our customers understand their own customers
                    better regarding a product.
                  </li>
                </ul>
                <h3>Customer Support Information</h3>
                <ul>
                  <li>
                    When you contact our support, we get your personal
                    informations like name, email address, mobile number and
                    chat history
                  </li>
                </ul>

                <h2>Minors</h2>
                <p>
                  The Bot is designed for users aged 13 and above. If we have
                  knowingly gathered Personal Information from minors. If you
                  are a parent or guardian and suspect that your child has
                  shared Personal Information with us, kindly reach out to us at
                  the provided address to request its removal.
                </p>
                <h2>Sharing Personal Information</h2>
                <p>
                  We do not disclose personal information. However, under
                  specific circumstances such as complying with legal
                  obligations or responding to valid requests like subpoenas or
                  search warrants, we may share your Personal Information. This
                  is done to uphold our rights and meet legal and regulatory
                  requirements.
                </p>
                <h2>Using Personal Information</h2>
                <p>
                  We utilize your Personal Information to deliver our services,
                  encompassing price negotiation with retailers and keeping you
                  informed about new products, services, and special offers.
                </p>
                <h2>Updates</h2>
                <p>
                  This Privacy Policy may be revised periodically to accommodate
                  practice changes, operational needs, or legal and regulatory
                  requirements.
                </p>

                <h2>Get In Touch</h2>
                <p>
                  If you have questions, wish to file a complaint, or seek
                  further details about our privacy practices, reach out to us
                  at{" "}
                  <a href="mailto:hello@trybargain.co">hello@trybargain.co</a>{" "}
                  via email
                </p>
                <img
                  class="w-full hidden"
                  src="https://landingfoliocom.imgix.net/store/collection/clarity-blog/images/blog-content/3/image.png"
                  alt=""
                />
              </article>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
