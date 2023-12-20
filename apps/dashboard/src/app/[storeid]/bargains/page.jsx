"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import Frame from "../components/frame";
import BargainDetails from "./components/bargain.details";
import BargainChats from "./components/bargain.chats";
import BargainSessions from "./components/bargain.sessions";
import ActiveBargainChatActions from "./components/active.bargain.chat.actions";
import Chat from "./components/chat";
import { useStoreStore } from "@/store/store.store";
import { useParams, usePathname, useRouter } from "next/navigation";

const Bargains = () => {
  const storeDetails = useStoreStore((state) => state.storeDetails);
  const { storeid } = useParams();
  const router = useRouter();

  useEffect(() => {
    if (storeDetails && storeid) {
      // compare storeid with storeDetails[0].slug. if not equal, we redirect to /storeDetails[0].slug
      if (storeid !== storeDetails[0].slug) {
        router.replace(`/${storeDetails[0].slug}`);
      }
    }
  }, [storeid, storeDetails]);

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  if (!isReady) return null;

  return (
    <Frame>
      <div className="flex flex-1 bg-white h-[calc(100vh_-_65px)]">
        <BargainSessions />

        <div className="flex flex-col flex-1">
          <div className="flex flex-1 h-full">
            <Chat />
            <div className="w-px bg-gray-200" />
            <BargainDetails />
          </div>
        </div>
      </div>
    </Frame>
  );
};

export default Bargains;
