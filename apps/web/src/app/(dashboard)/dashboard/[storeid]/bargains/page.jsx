"use client";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import Frame from "@/features/dashboard/components/frame";
import BargainDetails from "./components/bargain.details";
import BargainChats from "./components/bargain.chats";
import BargainSessions from "./components/bargain.sessions";
import ActiveBargainChatActions from "./components/active.bargain.chat.actions";
import Chat from "./components/chat";
import { useStoreStore } from "@/features/dashboard/store/store.store";
import { useParams, usePathname, useRouter } from "next/navigation";
import { get } from "http";
import notification from "@/features/dashboard/components/notification";
import { useRulesStore } from "@/features/dashboard/store/rules.store";
import { Head } from "next/head";

const Bargains = () => {
  const storeDetails = useStoreStore((state) => state.storeDetails);
  const { storeid } = useParams();
  const router = useRouter();

  useEffect(() => {
    if (storeDetails && storeid && storeDetails[0]) {
      // compare storeid with storeDetails[0].slug. if not equal, we redirect to /storeDetails[0].slug
      if (storeid !== storeDetails[0]?.slug) {
        router.replace(`/dashboard/${storeDetails[0]?.slug}`);
      }
    }
  }, [storeid, storeDetails]);

  const [isReady, setIsReady] = React.useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  const [sessions, setSessions] = useState(null);
  const getStoreSessions = useRulesStore((state) => state.getStoreSessions);

  const fetchSessions = async () => {
    getStoreSessions(storeid)
      .then((res) => {
        const ses = res?.data?.filter((x) => !!x?.chats);
        // sort sessions with field  "date_created"
        const sorted = ses?.sort((a, b) => {
          const dateA = new Date(a.date_created);
          const dateB = new Date(b.date_created);
          return dateB - dateA;
        });
        setSessions(sorted);
      })
      .catch((err) => {
        console.error(err);
        notification({
          status: "error",
          message: err?.message ?? "Error fetching sessions",
        });
      });
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  const [activeSession, setActiveSession] = useState(null);

  const [showSideProfile, setShowSideProfile] = useState(false);

  useEffect(() => {
    document.title = "Bargain / Sessions";

    return () => {
      document.title = "Bargain";
    };
  }, []);

  if (!isReady) return null;

  return (
    <Frame>
      <div className="flex flex-1 bg-white h-[calc(100vh_-_65px)]">
        <BargainSessions
          setActiveSession={(val) => setActiveSession(val)}
          sessions={sessions}
          activeSessionId={activeSession?.id}
        />
        <div className="w-px bg-gray-200 shrink-0 min-w-[1px]" />

        <div className={`flex flex-col flex-1`}>
          <div className="flex flex-1 h-full">
            <Chat
              session={activeSession}
              showSideProfile={() => setShowSideProfile(!showSideProfile)}
              removeCurrent={() => setActiveSession(null)}
            />
            <div className="w-px bg-gray-200 shrink-0 min-w-[1px]" />
            <BargainDetails showSideProfile={showSideProfile} />
          </div>
        </div>
      </div>
    </Frame>
  );
};

export default Bargains;
