/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useEffect } from "react";
import Frame from "@/features/dashboard/components/frame";
import withAuth from "@/features/dashboard/utils/withAuth";
import { useAuthStore } from "@/features/dashboard/store/auth.store";
import { useStoreStore } from "@/features/dashboard/store/store.store";
import { useParams, useRouter } from "next/navigation";
import { Head } from "next/head";
import Link from "next/link";
import Script from "next/script";

const Home = (props) => {
  const storeDetails = useStoreStore((state) => state.storeDetails);

  const { storeid } = useParams();

  const router = useRouter();

  useEffect(() => {
    if (storeDetails && storeDetails[0] && storeid) {
      const storeSlugs = storeDetails.map((store) => store?.slug);
      // compare storeid with storeDetails[0].slug. if not equal, we redirect to /storeDetails[0].slug
      if (!storeSlugs.includes(storeid) && storeDetails[0]?.slug) {
        router.replace(`/dashboard/${storeDetails[0]?.slug}`);
        return;
      }
    }
  }, [storeid, storeDetails]);

  useEffect(() => {
    document.title = "Bargain / Overview";

    return () => {
      document.title = "Bargain";
    };
  }, []);

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  if (!isReady) return null;

  return (
    <Frame>
      <Script src="https://player.vimeo.com/api/player.js" />
      <section className="md:py-12 py-4">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-6">
          <div className="text-center xl:flex lg:text-left lg:items-start">
            <div className="xl:max-w-xs mx-auto w-full lg:mx-0 mb-4">
              <h2 className="text-2xl w-max text-center md:text-left mx-auto md:mx-0 !leading-[150%] font-bold text-gray-900">
                Setup your store for <br />
                negotiation
              </h2>
            </div>

            <div className="md:max-w-xs xl:mx-auto mt-6 xl:ml-24 lg:max-w-none lg:mx-0 lg:mt-0 w-full">
              <p className="text-base font-medium text-gray-500">
                Negotiations on your store are guided by rules. Start creating
                rules
              </p>
              <div className="mt-4">
                <Link
                  href={`/dashboard/${storeid}/rules`}
                  className="pb-2 text-sm font-medium text-gray-900 transition-all duration-200 border-b border-gray-900"
                >
                  View or Create Rules
                </Link>
              </div>
            </div>
          </div>

          <div className="py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 gap-y-8 xl:grid-cols-6 lg:gap-x-12 xl:gap-x-20">
              <div className="xl:col-span-4 col-span-6 rounded-xl">
                <div
                  style={{ padding: "54.63% 0 0 0", position: "relative" }}
                  className=""
                >
                  <iframe
                    src="https://player.vimeo.com/video/909400192?badge=0&amp;autopause=0&amp;player_id=0&amp;app_id=58479"
                    frameborder="0"
                    allow="autoplay; fullscreen; picture-in-picture"
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      width: "100%",
                      height: "100%",
                    }}
                    title="Bargain Setup with Shopify"
                  ></iframe>
                </div>
              </div>

              <div className="xl:col-span-2 col-span-6">
                <div className="relative overflow-hidden text-center bg-gray-900 rounded-lg">
                  <div className="absolute inset-0">
                    <img
                      className="object-cover object-top w-full h-full"
                      src="https://landingfoliocom.imgix.net/store/collection/clarity-blog/images/sidebar-newsletter/4/line-pattern.svg"
                      alt=""
                    />
                  </div>

                  <div className="absolute inset-x-0 bottom-0">
                    <div className="w-full h-64 mx-auto blur-2xl opacity-40 filter"></div>
                  </div>

                  <div className="absolute inset-x-0 bottom-0">
                    <img
                      className="xl:object-contain object-top w-full h-full"
                      src="https://landingfoliocom.imgix.net/store/collection/clarity-blog/images/sidebar-newsletter/4/man-1.png"
                      alt=""
                    />
                  </div>

                  <div className="relative px-4 py-5 sm:p-6">
                    <p className="text-xl font-bold text-white">
                      Get weekly marketing tips, grow your business
                    </p>
                    <p className="mt-3 text-sm font-normal leading-6 text-gray-400">
                      Boost sales with top negotiation tactics and smart
                      discount strategies.
                    </p>

                    <form className="mt-56 space-y-4">
                      <button
                        type="submit"
                        disabled
                        className="relative flex items-center justify-center w-full px-4 py-3 text-base sm:py-3.5 border border-transparent font-semibold text-gray-900 transition-all duration-200 bg-white rounded-lg sm:text-sm focus:ring-2 focus:ring-offset-gray-900 focus:ring-offset-2 focus:outline-none hover:bg-gray-100"
                      >
                        Join Now
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </Frame>
  );
};

export default withAuth(Home);
