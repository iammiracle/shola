"use client";
import Image from 'next/image'
import React, {useState} from "react";
import Frame from '../components/frame';
import BargainDetails from './components/bargain.details';
import BargainChats from './components/bargain.chats';
import BargainSessions from './components/bargain.sessions';
import ActiveBargainChatActions from './components/active.bargain.chat.actions';

const Bargains = () => {
    return (
        <Frame>
            <div className="flex flex-1 bg-white h-screen">                
                <BargainSessions/>

                <div className="flex flex-col flex-1">
                    <div className="sticky top-0 z-10 flex flex-shrink-0 h-16 bg-white border-b border-gray-200">
                        <ActiveBargainChatActions/>
                    </div>

                    <main className="flex flex-1 h-screen">
                        <BargainChats/>
                        <div className="w-px bg-gray-200" />
                        <BargainDetails/>
                        
                    </main>

                </div>
            </div>
        </Frame>
    )
}

export default Bargains