import { h } from 'preact';

import Chat from './chat/chat';
import { useState } from 'preact/hooks';

const Main = () => {
    const [showChat, setShowChat] = useState(false);

    return (
        <div style={{ width: '100%' }} className={`my-widget no-scrollbar`}>
            <div className="w-full">
                <button
                    onClick={() => setShowChat(true)}
                    className="inline-flex items-center justify-center w-full px-[40px] h-[46px] text-[18px] font-bold text-white transition-all duration-500 bg-[#ef32a6] sm:mt-0 rounded-[3px]"
                    role="button"
                >
                    <img
                        src="https://ik.imagekit.io/vpmuiyu4v/android-chrome-512x512.png?updatedAt=1705051809699"
                        alt=""
                        className="mr-2 h-[20px] w-auto"
                    />
                    Try Bargain
                </button>

                <p className="mt-2 text-[16px] text-[#ef32a6] font-inter font-semibold text-center">
                    Instant Chatbot - No Login Needed
                </p>
            </div>

            {showChat && (
                <section className="fixed md:w-[400px] w-auto md:h-[70vh] h-auto md:min-h-[600px] z-[100] md:right-4 right-0 bottom-0 md:bottom-4 md:top-[unset] top-0 md:left-[unset] left-0">
                    <Chat
                        close={() => {
                            localStorage.removeItem('bargain-session-id');
                            setShowChat(false);
                        }}
                    />
                </section>
            )}
        </div>
    );
};

export default Main;
