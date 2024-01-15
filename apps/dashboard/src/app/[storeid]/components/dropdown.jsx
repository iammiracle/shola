import { useAuthStore } from "@/store/auth.store";
import { useRulesStore } from "@/store/rules.store";
import { useStoreStore } from "@/store/store.store";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import React from "react";

export default function DropDown({ closeModal }) {
  const router = useRouter();

  const user_data = useAuthStore((state) => state.user_data);

  const resetAuth = useAuthStore((state) => state.resetAuth);
  const resetStore = useStoreStore((state) => state.resetStore);
  const resetRules = useRulesStore((state) => state.resetRules);

  const { storeid } = useParams();

  return (
    <div
      onClick={(e) => (e.target === e.currentTarget ? closeModal() : null)}
      className="fixed inset-0 left-0 z-[140] flex h-screen w-full items-center justify-center md:left-4 md:top-[70px] md:items-start md:justify-end"
    >
      <div
        className="no-scrollbar absolute inset-0 top-[60px] z-50 flex h-screen w-screen list-none flex-col items-start divide-gray-100 self-end overflow-y-auto rounded-md bg-white md:px-0 md:pl-0 pt-[20px] pb-6 text-base shadow-lg md:right-8 md:-top-3 md:left-[unset] md:h-[280px] md:w-max md:pt-0 md:pb-0"
        id="dropdown"
      >
        <div
          onClick={() => closeModal()}
          className="bg-white absolute top-2 right-2 flex h-[40px] w-[40px] cursor-pointer items-center justify-center rounded-full md:hidden"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="#000"
            className="h-8 w-8"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </div>
        {/* account section */}
        <div className="flex w-full gap-4 bg-[#f5f6fa] py-3 pl-6">
          <div className="relative h-[40px] w-[40px] min-w-[40px] rounded-full">
            <Image
              src={
                "https://landingfoliocom.imgix.net/store/collection/clarity-dashboard/images/vertical-menu/1/avatar-male.png"
              }
              fill
              alt="Vendor"
              className="rounded-full object-cover bg-white object-center"
            />
          </div>
          <div className="flex w-full flex-col gap-2 pr-16 text-xs font-medium relative">
            <span className="w-full break-all text-gray-700 text-[0.875rem] font-bold">
              {user_data?.data?.data?.first_name +
                " " +
                (user_data?.data?.data?.last_name ?? "")}
            </span>
            <p
              onClick={() => closeModal()}
              className="cursor-pointer text-[12px] font-medium text-gray-400"
            >
              {user_data?.data?.data?.email}
            </p>
          </div>
        </div>
        <div className="hr-color mt-0 mb-2 h-[1px] min-h-[1px] w-full min-w-[100%]"></div>
        <ul className="ml-0 mb-1 w-full py-1 pl-0" aria-labelledby="dropdown">
          <li
            onClick={() => {
              router.push(`/${storeid}/settings?tab=profile`);
            }}
            className="flex items-center gap-2 pl-6 pr-12 text-gray-700 hover:text-blue"
          >
            <svg
              className="flex-shrink-0 w-6 h-6"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>

            <span className="block cursor-pointer py-3 text-sm">
              Account Settings
            </span>
          </li>
          <li
            onClick={() => {
              router.push(`/${storeid}/bargains`);
            }}
            className="flex items-center gap-2 pl-6 pr-12 text-gray-700 hover:text-blue"
          >
            <svg
              className="flex-shrink-0 w-6 h-6"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M7 8h10M7 12h4m-6 6h6l-2-2H5a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v11a2 2 0 01-2 2h-3l-4 4v-4z"
              />
            </svg>

            <span className="block cursor-pointer py-3 text-sm">Bargains</span>
          </li>
          <li
            onClick={() => {
              router.push(`/${storeid}/rules`);
            }}
            className="flex items-center gap-2 pl-6 pr-12 text-gray-700 hover:text-blue"
          >
            <svg
              className="flex-shrink-0 w-6 h-6"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"
              />
            </svg>

            <span className="block cursor-pointer py-3 text-sm">Rules</span>
          </li>

          <div className="bg-gray-200 mt-2 mb-2 h-[1px] min-h-[1px] w-full"></div>
          <li
            onClick={() => {
              resetAuth();
              resetStore();
              resetRules();
              localStorage.removeItem("activeShop");
              router.replace("/auth/login-email");
            }}
            className="flex items-center gap-2 pl-7 pr-12 text-gray-700 hover:text-blue"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-log-out"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" x2="9" y1="12" y2="12" />
            </svg>

            <span className="block cursor-pointer py-3 text-sm">Logout</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
