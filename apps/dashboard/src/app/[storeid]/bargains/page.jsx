"use client";
import Image from "next/image";
import React, { useState } from "react";
import Frame from "../components/frame";
import BargainDetails from "./components/bargain.details";
import BargainChats from "./components/bargain.chats";
import BargainSessions from "./components/bargain.sessions";
import ActiveBargainChatActions from "./components/active.bargain.chat.actions";
import Chat from "./components/chat";

const Bargains = () => {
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
