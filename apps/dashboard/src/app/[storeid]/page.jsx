/* eslint-disable @next/next/no-img-element */
"use client";
import React, { useEffect } from "react";
import Frame from "./components/frame";
import withAuth from "../utils/withAuth";
import { useAuthStore } from "@/store/auth.store";
import { useStoreStore } from "@/store/store.store";
import { useParams, useRouter } from "next/navigation";
import { Head } from "next/head";

const Home = (props) => {
  const user_data = useAuthStore((state) => state.user_data);
  console.log(user_data);
  const storeDetails = useStoreStore((state) => state.storeDetails);

  const { storeid } = useParams();

  const router = useRouter();

  useEffect(() => {
    if (storeDetails && storeid) {
      // compare storeid with storeDetails[0].slug. if not equal, we redirect to /storeDetails[0].slug
      if (storeid !== storeDetails[0].slug) {
        router.replace(`/${storeDetails[0].slug}`);
        return;
      }
      // check if store is active
      if (!storeDetails[0].active) {
        router.replace("/welcome?status=inactive");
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

      <section className="py-12">
        <div className="px-4 mx-auto max-w-7xl sm:px-6 lg:px-8">
          <div className="text-center lg:flex lg:text-left lg:items-start">
            <div className="max-w-xs mx-auto lg:mx-0">
              <h2 className="text-2xl font-bold text-gray-900">
                Your Widget is Ready <br />
                Last 7 Days
              </h2>
            </div>

            <div className="max-w-xs mx-auto mt-6 lg:ml-24 lg:max-w-none lg:mx-0 lg:mt-0">
              <p className="text-base font-medium text-gray-500">
                We&apos;ve collected the latest NFTs for you to choose. Start
                collecting.
              </p>
              <div className="mt-4">
                <a
                  href="#"
                  title=""
                  className="pb-2 text-sm font-medium text-gray-900 transition-all duration-200 border-b border-gray-900"
                >
                  {" "}
                  See All Collections{" "}
                </a>
              </div>
            </div>
          </div>

          <div className="py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 gap-y-8 lg:grid-cols-6 lg:gap-x-12 xl:gap-x-20">
              <div className="bg-gray-100 lg:col-span-4 rounded-xl">
                <div className="px-4 py-5 sm:p-6 h-96"></div>
              </div>

              <div className="lg:col-span-2">
                <div className="relative overflow-hidden text-center bg-gray-900 rounded-lg">
                  <div className="absolute inset-0">
                    <img
                      className="object-cover w-full h-full"
                      src="https://landingfoliocom.imgix.net/store/collection/clarity-blog/images/sidebar-newsletter/4/line-pattern.svg"
                      alt=""
                    />
                  </div>

                  <div className="absolute inset-x-0 bottom-0">
                    <div className="w-full h-64 mx-auto blur-2xl opacity-40 filter"></div>
                  </div>

                  <div className="absolute inset-x-0 bottom-0">
                    <img
                      className="object-contain w-full h-full"
                      src="https://landingfoliocom.imgix.net/store/collection/clarity-blog/images/sidebar-newsletter/4/man-1.png"
                      alt=""
                    />
                  </div>

                  <div className="relative px-4 py-5 sm:p-6">
                    <p className="text-xl font-bold text-white">
                      Get weekly marketing tips, grow your business
                    </p>
                    <p className="mt-3 text-sm font-normal leading-6 text-gray-400">
                      Lorem ipsum dolor sit amet, consec teta dip iscing elit.
                      Sit quis auctor
                    </p>

                    <form action="#" method="POST" className="mt-56 space-y-4">
                      <button
                        type="submit"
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
