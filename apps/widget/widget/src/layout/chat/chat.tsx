import { h } from 'preact';
import { useState, useEffect, useRef } from 'preact/hooks';

import { useContext } from 'preact/hooks';
import { GlobalsContext, ServiceContext } from '../../AppContext';

export default function Chat({ close }: { close: () => void }) {
    const [message, setMessage] = useState('');
    const [sessionId, setSessionId] = useState<string | null>('');

    const service = useContext(ServiceContext);
    const globals = useContext(GlobalsContext);

    const [isLoading, setIsLoading] = useState(false);

    const [sessionMessages, setSessionMessages] = useState<
        { role: string; content: string; timestamp: string }[]
    >([]);

    const [currentProduct, setCurrentProduct] = useState<{
        product_id: string;
        variant_id: string;
        name: string;
        price: number;
        url: string;
        handle: string;
    }>();

    useEffect(() => {
        if (!globals.rule_data || !globals.currentVariantId) {
            console.log(
                'Bargain - getting current product: Rule data not found'
            );
            setIsLoading(false);
            return;
        }
        const currentProduct = globals.rule_data.items.find(
            (item) =>
                item.variant_id.toString() ===
                globals?.currentVariantId?.toString()
        );
        console.log('Current product', currentProduct);
        setCurrentProduct(currentProduct);
    }, [globals.ruleSlug, globals.currentVariantId]);

    // scrolling
    useEffect(() => {
        // show deal button if count of messages is greater than 3
        if (sessionMessages?.length > 5) {
            // setShowDealBtn(true);
        }
    }, [sessionMessages]);

    // create or fetch session
    useEffect(() => {
        if (!globals?.rule_data || !globals?.currentVariantId) {
            console.log('Bargain - create session: Rule data not found');
            setIsLoading(false);
            return;
        }

        if (!sessionId) {
            // create new session
            service
                ?.createNewSession(
                    globals.rule_data.slug,
                    globals.rule_data.store.slug,
                    globals.productId!,
                    globals.currentVariantId
                )
                .then((res) => {
                    console.log('Session created', res);
                    setSessionId(res?.slug);
                    setIsLoading(false);
                    setSessionMessages(res?.chats?.slice(3) ?? []);
                    setSendingMessage(false);
                    // initiateChat(
                    //     res?.slug,
                    //     globals?.rule_data?.items?.find(
                    //         (item) =>
                    //             item.variant_id.toString() ===
                    //             globals?.currentVariantId?.toString()
                    //     )
                    // );
                })
                .catch((err) => {
                    console.log(err);
                    setIsLoading(false);
                });
        }
    }, [globals.rule_data, globals.currentVariantId]);

    useEffect(() => {
        if (!isLoading) {
            scrollToEndOfMessagesDiv();
        }
    }, [sessionMessages]);

    const chatRef = useRef<HTMLDivElement>(null);

    const scrollToEndOfMessagesDiv = () => {
        chatRef.current?.scrollTo({
            top: chatRef.current?.scrollHeight,
            behavior: 'smooth',
        });
    };

    const [loadingCheckout, setLoadingCheckout] = useState(false);
    const [showCheckoutBtn, setShowCheckoutBtn] = useState(false);

    const getCheckoutUrl = () => {
        setLoadingCheckout(true);
        service
            ?.initiateShopifyCheckout(
                currentProduct?.variant_id ?? '',
                sessionId ?? '',
                globals?.rule_data?.store.slug ?? ''
            )
            .then((res) => {
                console.log(res);
                setLoadingCheckout(false);
                window.open(res, '_blank');
                close();
            })
            .catch((err) => {
                setLoadingCheckout(false);
                console.log(err);
            });
    };

    const [truce, setTruce] = useState(75);

    const saveDealValue = () => {
        service
            ?.saveTruceValue(truce)
            .then((res) => {
                console.log(res);
                setShowCheckoutBtn(true);
            })
            .catch((err) => {
                console.log(err);
            });
    };

    const [sendingMessage, setSendingMessage] = useState(true);

    const initiateChat = (sessionId: any, item: any) => {
        if (!globals.rule_data) {
            console.error('Bargain - send message: Rule details not found');
            setIsLoading(false);
            return;
        }
        if (globals.rule_data?.items?.length === 0) {
            console.error('Bargain - send message: No products found');
            setIsLoading(false);
            return;
        }
        if (!sessionId) {
            console.error('Bargain - send message: Session not found');
            setIsLoading(false);
            return;
        }
        if (!item) {
            console.error('Bargain - send message: Current product not found');
            setIsLoading(false);
            return;
        }
        setSendingMessage(true);
        const url = `https://bargain-model-api.onrender.com/api/v1/initiate-negotiation`;
        const productPrice = item?.price ?? 0;
        const body = {
            session_slug: sessionId?.toString() ?? '',
            store_slug: globals.rule_data.store.slug ?? '',
            product_name: item?.name ?? '',
            retail_price: productPrice,
            minimum_price:
                productPrice -
                (globals.rule_data?.threshold / 100) * productPrice,
        };

        fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify(body),
        })
            .then((res) => res.json())
            .then((res) => {
                setSessionMessages(res?.data?.conversation?.slice(3) ?? []);
                setSendingMessage(false);
            })
            .catch((err) => {
                setSendingMessage(false);
                console.log(err);
            });
    };

    const restSendMessage = (e: any) => {
        e?.preventDefault();
        if (!globals.rule_data) {
            console.error('Bargain - send message: Rule details not found');
            setIsLoading(false);
            return;
        }
        if (globals.rule_data?.items?.length === 0) {
            console.error('Bargain - send message: No products found');
            setIsLoading(false);
            return;
        }
        if (!sessionId) {
            console.error('Bargain - send message: Session not found');
            setIsLoading(false);
            return;
        }
        setMessage('');
        setSendingMessage(true);
        // add current typed message to sessionMessages

        setSessionMessages((prevMessages) => [
            ...prevMessages,
            {
                role: 'user',
                content: message,
                timestamp: new Date().toISOString(),
            },
        ]);
        const url = `https://bargain-api.onrender.com/api/v1/bargain/${
            globals.rule_data.store.slug
        }/session/${sessionId?.toString()}/update/`;
        const body = {
            chats: [
                {
                    role: 'user',
                    content: message,
                },
            ],
        };

        fetch(url, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
            },
            body: JSON.stringify(body),
        })
            .then((res) => res.json())
            .then((res) => {
                setSessionMessages(res?.data?.chats?.slice(3) ?? []);
                // check if we have finalPrice and greater than 0 in res?.data?.finalPrice
                if (res?.data?.truce > 0) {
                    setShowCheckoutBtn(true);
                    const productPrice = currentProduct?.price ?? 0;
                    const discountPercentage =
                        (1 - res?.data?.truce / productPrice) * 100;
                    console.log('Discount percentage', discountPercentage);
                }
                setMessage('');
                setSendingMessage(false);
            })
            .catch((err) => {
                setSendingMessage(false);
                console.log(err);
            });
    };

    return (
        <div class="flex relative flex-col h-full justify-end w-full bg-white pt-0 shadow-custom-bargain rounded-[8px] rounded-b-none">
            <div class="flex sm:items-center relative mb-auto justify-between py-[12px] border-b-[1px] border-gray-200 px-[16px]">
                <div class="relative flex items-center space-x-[16px]">
                    <div class="flex flex-col leading-tight">
                        <img
                            className="w-auto h-12"
                            height={32}
                            width={92}
                            src="https://ik.imagekit.io/vpmuiyu4v/bargain.png?updatedAt=1705056165488"
                            alt=""
                        />
                    </div>
                </div>
                <div
                    onClick={() => close()}
                    className="absolute right-[8px] top-1/2 -translate-y-1/2 flex h-[30px] w-[30px] cursor-pointer items-center justify-center rounded-full bg-gray-200"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        className="lucide lucide-x text-gray-400"
                    >
                        <path d="M18 6 6 18" />
                        <path d="m6 6 12 12" />
                    </svg>
                </div>
            </div>
            <div
                id="messages"
                ref={chatRef}
                class={`flex flex-col space-y-4 p-3 overflow-y-scroll h-max pt-8 no-scrollbar pb-8 ${
                    sessionMessages.length === 0
                        ? 'justify-start'
                        : 'justify-start'
                }`}
            >
                {sessionMessages.map((message, i) => (
                    <div key={i}>
                        {message?.role === 'user' ? (
                            <OutGoingMessage {...message} />
                        ) : (
                            <IncomingMessage {...message} />
                        )}
                    </div>
                ))}
                {sendingMessage && !isLoading && (
                    <div>
                        <LoadingResponse />
                    </div>
                )}
                {!isLoading &&
                    sessionMessages.length === 0 &&
                    !sendingMessage && (
                        <div className="flex flex-col items-center justify-center self-center">
                            <span className="text-gray-400 text-[14px]">
                                No messages yet. Start the conversation!
                            </span>
                        </div>
                    )}
                {isLoading && sessionMessages.length === 0 && (
                    <div className="flex flex-col items-center justify-center self-center">
                        <span className="text-gray-400 text-[14px]">
                            Loading...
                        </span>
                    </div>
                )}
            </div>
            <div class="border-t-[1px] border-gray-200 pt-2 mb-1 sm:mb-2">
                {!showCheckoutBtn ? (
                    <form className="relative flex px-4">
                        <input
                            type="text"
                            placeholder="Reply here..."
                            value={message}
                            disabled={isLoading}
                            readOnly={isLoading}
                            onInput={(e: any) =>
                                setMessage(e?.target?.value ?? '')
                            }
                            class="w-full focus:outline-none focus:placeholder-gray-400 text-gray-600 placeholder-gray-600 pl-2 pr-12 rounded-md py-3 input-disable-effects"
                        />
                        <div class="absolute right-4 items-center inset-y-0 hidden sm:flex">
                            <button
                                // onClick={(e) => sendMessage(e)}
                                onClick={(e) => restSendMessage(e)}
                                type="submit"
                                disabled={message?.length === 0}
                                class="inline-flex items-center justify-center ml-4 rounded-full w-[40px] h-[40px] transition duration-500 ease-in-out text-white bg-blue-500 hover:bg-blue-400 focus:outline-none disabled:bg-gray-300"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="24"
                                    height="24"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    className="lucide lucide-send mr-0.5 mt-0.5"
                                >
                                    <path d="m22 2-7 20-4-9-9-4Z" />
                                    <path d="M22 2 11 13" />
                                </svg>
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="w-full justify-center gap-8 px-2 flex">
                        <button
                            onClick={() => {
                                getCheckoutUrl();
                            }}
                            disabled={loadingCheckout}
                            className="bg-[#ef32a6] text-white w-full font-semibold text-[16px] px-[28px] py-[6px] rounded-[9999px] disabled:opacity-50"
                        >
                            {loadingCheckout ? (
                                <span>Loading...</span>
                            ) : (
                                'Proceed to Checkout'
                            )}
                        </button>
                    </div>
                )}
                <div className="w-full px-4 mt-1 pt-[2px] border-t-[1px] border-gray-200 flex justify-center items-center">
                    <p className="text-gray-400 text-[14px] font-medium">
                        Powered by{' '}
                        <span
                            className="text-[#ef32a6] font-semibold cursor-pointer"
                            onClick={() => {
                                window.open('https://trybargain.co', '_blank');
                            }}
                        >
                            Bargain
                        </span>
                    </p>
                </div>
            </div>
        </div>
    );
}

function OutGoingMessage({
    role,
    content,
    timestamp,
}: {
    role: string;
    content: string;
    timestamp: string;
}) {
    return (
        <div class="chat-message self-end">
            <div class="flex items-start justify-end gap-2">
                <div class="flex flex-col space-y-1 text-[12px] max-w-[320px] mx-2 order-1 items-end">
                    <div className="flex gap-2 items-center flex-row-reverse">
                        <span className="font-semibold capitalize text-[14px] text-gray-600">
                            You
                        </span>
                        <span className="font-medium text-[12px] text-gray-400 hidden">
                            {formatDuration(timestamp)} ago
                        </span>
                    </div>
                    <span class="px-4 py-2 rounded-[8px] inline-block rounded-tr-none bg-blue-600 text-white ">
                        {content}
                    </span>
                </div>
                <img
                    src="https://ik.imagekit.io/vpmuiyu4v/60111.jpg?updatedAt=1705571919643"
                    alt="My profile"
                    class="w-[40px] h-[40px] rounded-full order-2 hidden"
                />
            </div>
        </div>
    );
}

function IncomingMessage({
    role,
    content,
    timestamp,
}: {
    role: string;
    content: string;
    timestamp: string;
}) {
    return (
        <div class="chat-message self-end">
            <div class="flex items-start gap-2">
                <div class="flex flex-col space-y-1 text-[12px] max-w-[320px] mx-2 order-2 items-start">
                    <div className="flex gap-2 items-center">
                        <span className="font-semibold capitalize text-[14px] text-gray-600">
                            {role}
                        </span>
                        <span className="font-medium text-[12px] text-gray-400 hidden">
                            {formatDuration(timestamp)} ago
                        </span>
                    </div>
                    <span class="px-4 py-2 rounded-[8px] inline-block rounded-tl-none border-gray-300 text-gray-600 border-[1px] shadow-sm">
                        {content}
                    </span>
                </div>
                <div className="w-[40px] h-[40px] rounded-full flex justify-center items-center overflow-hidden border-[1px] border-[#ef32a6] bg-white">
                    <img
                        src="https://ik.imagekit.io/vpmuiyu4v/android-chrome-512x512.png?updatedAt=1705051809699"
                        alt="My profile"
                        class="w-[25px] h-[25px] object-contain ml-[5px] mb-[2px]"
                        style={{
                            backgroundSize: 'contain',
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

function LoadingResponse() {
    return (
        <div class="chat-message mb-4 self-end">
            <div class="flex items-start gap-2">
                <div class="flex flex-col space-y-1 text-[12px] max-w-[320px] mx-2 order-2 pb-4 items-start">
                    <div className="flex gap-2 items-center">
                        <span className="font-semibold capitalize text-[14px] text-gray-600">
                            Assistant
                        </span>
                        <span className="font-medium text-[12px] text-gray-400 hidden">
                            {formatDuration(new Date().toISOString())} ago
                        </span>
                    </div>
                    <div class="loading">
                        <div></div>
                    </div>
                </div>
                <div className="w-[40px] h-[40px] rounded-full flex justify-center items-center overflow-hidden border-[1px] border-[#ef32a6] bg-white">
                    <img
                        src="https://ik.imagekit.io/vpmuiyu4v/android-chrome-512x512.png?updatedAt=1705051809699"
                        alt="My profile"
                        class="w-[25px] h-[25px] object-contain ml-[5px] mb-[2px]"
                        style={{
                            backgroundSize: 'contain',
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

function formatDuration(timestamp: string): string {
    const currentTime = new Date();
    const elapsedTime = currentTime.getTime() - new Date(timestamp).getTime();
    const seconds = Math.floor(elapsedTime / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const weeks = Math.floor(days / 7);
    const months = Math.floor(weeks / 4);
    const years = Math.floor(months / 12);

    if (seconds < 60) {
        return `${seconds}s`;
    } else if (minutes < 60) {
        return `${minutes}m`;
    } else if (hours < 24) {
        return `${hours}h`;
    } else if (days < 7) {
        return `${days}d`;
    } else if (weeks < 4) {
        return `${weeks}w`;
    } else if (months < 12) {
        return `${months}m`;
    } else if (years < 10) {
        return `${years}y`;
    } else {
        return '10y+';
    }
}
