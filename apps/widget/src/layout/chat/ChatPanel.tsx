import { h, Fragment } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import type { ChatController, ChatMessage, ChatState } from '../../chat/controller';
import { MAX_MESSAGE_LENGTH } from '../../chat/controller';
import { useChat } from '../../chat/useChat';
import { BARGAIN_ICON } from '../BargainButton';

/** The agent's display name. */
const AGENT_NAME = 'Bargain AI';

const FOCUSABLE =
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function formatPrice(amount: number | null | undefined, currency?: string | null) {
    if (amount === null || amount === undefined || !isFinite(amount)) return '';
    if (currency) {
        try {
            return new Intl.NumberFormat(undefined, {
                style: 'currency',
                currency,
                currencyDisplay: 'narrowSymbol' as any, // "$" not "US$" (es2020 lib)
            }).format(amount);
        } catch (e) {
            // unknown currency code
        }
    }
    return amount.toFixed(2);
}

interface Props {
    id: string;
    open: boolean;
    controller: ChatController;
    onClose: () => void;
}

/**
 * Chat dialog. Rendered in its own host at the end of <body> (not inside the
 * product form) so storefront click handlers, transforms and stacking
 * contexts can't interfere with it.
 */
export default function ChatPanel({ id, open, controller, onClose }: Props) {
    const state = useChat(controller);
    const panelRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const logRef = useRef<HTMLDivElement>(null);
    const [confirmEnd, setConfirmEnd] = useState(false);

    const ended =
        state.status === 'agreed' ||
        state.status === 'failed' ||
        state.status === 'cancelled';

    // When the dialog opens, or its bottom area swaps (composer <-> offer
    // confirmation <-> deal done), move focus to that area's main control
    // so keyboard and screen-reader users aren't left on a removed node.
    const view = ended ? state.status : state.pendingDeal ? 'deal' : 'chat';
    useEffect(() => {
        if (!open) return;
        const t = setTimeout(() => {
            const panel = panelRef.current;
            const target =
                panel?.querySelector<HTMLElement>('[data-autofocus]:not([disabled])') ?? panel;
            const active = document.activeElement;
            if (!panel?.contains(active) || active === panel || active === document.body || !(active as HTMLElement).offsetParent) {
                target?.focus();
            }
        }, 50);
        return () => clearTimeout(t);
    }, [open, view, state.checkout.state, !!state.sessionId, state.connection]);

    useEffect(() => {
        if (open) setConfirmEnd(false);
    }, [open]);

    // keep the newest message in view
    const last = state.messages[state.messages.length - 1];
    useEffect(() => {
        const el = logRef.current;
        if (el) el.scrollTop = el.scrollHeight;
    }, [state.messages.length, last?.content, state.typing, state.pendingDeal, open]);

    // focus trap + Escape
    const onKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
            e.stopPropagation();
            onClose();
            return;
        }
        if (e.key !== 'Tab' || !panelRef.current) return;
        const nodes = Array.from(
            panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)
        ).filter((n) => n.offsetParent !== null || n === document.activeElement);
        if (!nodes.length) return;
        const first = nodes[0];
        const lastNode = nodes[nodes.length - 1];
        const active = document.activeElement;
        if (e.shiftKey && (active === first || active === panelRef.current)) {
            e.preventDefault();
            lastNode.focus();
        } else if (!e.shiftKey && active === lastNode) {
            e.preventDefault();
            first.focus();
        }
    };

    const titleId = `${id}-title`;
    // a failed message can't be safely re-sent (the server may have it);
    // Retry is for connection / session-start failures
    const canRetry =
        !state.sessionId || (state.mode === 'socket' && state.connection !== 'connected');

    return (
        <div
            ref={panelRef}
            id={id}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-hidden={!open}
            tabIndex={-1}
            onKeyDown={onKeyDown}
            className={`fixed inset-0 md:inset-auto md:right-4 md:bottom-4 md:w-[400px] md:h-[min(80vh,680px)] md:min-h-[480px] z-[2147483647] flex flex-col bg-white text-gray-800 text-[15px] leading-normal md:rounded-xs md:border md:border-gray-200 shadow-2xl overflow-hidden origin-bottom-right transition duration-200 ease-out outline-none ${
                open
                    ? 'opacity-100 scale-100 visible'
                    : 'opacity-0 scale-95 invisible pointer-events-none'
            }`}
        >
            <Header
                state={state}
                titleId={titleId}
                ended={ended}
                onClose={onClose}
                onEnd={() => setConfirmEnd(true)}
            />

            {state.product && !ended && <ProductStrip state={state} />}

            {confirmEnd && !ended && (
                <div className="flex items-center gap-2 px-4 py-2 bg-amber-50 border-b border-amber-200 text-[14px]">
                    <span className="flex-1">End this negotiation?</span>
                    <button
                        type="button"
                        className="px-3 py-1 rounded-md bg-gray-900 text-white font-semibold cursor-pointer"
                        onClick={() => {
                            setConfirmEnd(false);
                            controller.cancel();
                        }}
                    >
                        End
                    </button>
                    <button
                        type="button"
                        className="px-3 py-1 rounded-md border border-gray-300 bg-white font-semibold cursor-pointer"
                        onClick={() => setConfirmEnd(false)}
                    >
                        Keep chatting
                    </button>
                </div>
            )}

            {state.status === 'agreed' ? (
                <DealDone state={state} controller={controller} onClose={onClose} />
            ) : (
                <Fragment>
                    <div
                        ref={logRef}
                        role="log"
                        aria-live="polite"
                        aria-label={`Conversation with ${AGENT_NAME}`}
                        className="flex-1 flex flex-col gap-3 overflow-y-auto no-scrollbar px-4 py-5"
                    >
                        {state.messages.map((m) => (
                            <Message
                                key={m.id}
                                message={m}
                                canFeedback={
                                    state.mode === 'socket' &&
                                    state.connection === 'connected' &&
                                    !!state.sessionId
                                }
                                onFeedback={(rating) => controller.sendFeedback(m.id, rating)}
                            />
                        ))}
                        {(state.typing || state.awaitingReply) && !last?.streaming && (
                            <TypingIndicator />
                        )}
                        {state.starting && !state.messages.length && (
                            <p className="self-center text-gray-500 text-[14px]">
                                Connecting you to {AGENT_NAME}…
                            </p>
                        )}
                        {ended && <Ended state={state} controller={controller} />}
                    </div>

                    {state.error && (
                        <div
                            role="alert"
                            className="mx-4 mb-2 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[14px] text-red-800"
                        >
                            <span className="flex-1">{state.error}</span>
                            {canRetry && (
                                <button
                                    type="button"
                                    className="font-semibold underline cursor-pointer"
                                    onClick={() => controller.retry()}
                                >
                                    Retry
                                </button>
                            )}
                            <button
                                type="button"
                                aria-label="Dismiss error"
                                className="cursor-pointer px-1"
                                onClick={() => controller.dismissError()}
                            >
                                ×
                            </button>
                        </div>
                    )}

                    {!ended &&
                        (state.pendingDeal ? (
                            <DealConfirm state={state} controller={controller} />
                        ) : (
                            <Composer
                                state={state}
                                controller={controller}
                                inputRef={inputRef}
                            />
                        ))}
                </Fragment>
            )}

            <div className="flex justify-center items-center px-4 py-2 border-t border-gray-100">
                <p className="text-gray-500 text-[13px] font-medium">
                    Powered by{' '}
                    <span className="text-brand-strong font-semibold">Bargain</span>
                </p>
            </div>
        </div>
    );
}

function Header({
    state,
    titleId,
    ended,
    onClose,
    onEnd,
}: {
    state: ChatState;
    titleId: string;
    ended: boolean;
    onClose: () => void;
    onEnd: () => void;
}) {
    const live = state.connection === 'connected' || state.mode === 'rest';
    const dot =
        live ? 'bg-emerald-500' : state.connection === 'offline' ? 'bg-red-500' : 'bg-amber-400';
    const label = live
        ? 'Online'
        : state.connection === 'offline'
          ? 'Offline'
          : state.connection === 'idle'
            ? ''
            : 'Connecting…';

    return (
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200">
            <div className="relative w-[40px] h-[40px] shrink-0 rounded-full flex justify-center items-center border border-brand bg-white">
                <img src={BARGAIN_ICON} alt="" className="w-[24px] h-[24px] object-contain" />
                <span
                    className={`absolute -right-0.5 -bottom-0.5 w-[11px] h-[11px] rounded-full border-2 border-white ${dot}`}
                    aria-hidden="true"
                />
            </div>
            <div className="flex-1 min-w-0 leading-tight">
                <h2 id={titleId} className="m-0 text-[16px] font-bold text-gray-900">
                    {AGENT_NAME}{' '}
                    <span className="font-medium text-gray-500 text-[13px]">
                        · sales agent
                    </span>
                </h2>
                <p className="m-0 text-[12px] text-gray-500" aria-live="polite">
                    {label}
                </p>
            </div>
            {state.sessionId && !ended && (
                <button
                    type="button"
                    onClick={onEnd}
                    aria-label="End negotiation"
                    className="text-[13px] font-semibold text-gray-500 hover:text-gray-800 px-2 py-1 rounded-md cursor-pointer"
                >
                    End
                </button>
            )}
            <button
                type="button"
                onClick={onClose}
                aria-label="Close chat"
                className="flex h-[32px] w-[32px] cursor-pointer items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600"
            >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                </svg>
            </button>
        </div>
    );
}

function ProductStrip({ state }: { state: ChatState }) {
    const p = state.product!;
    const currency = state.currency ?? p.currency;
    return (
        <div className="flex items-center gap-3 px-4 py-2 bg-gray-50 border-b border-gray-200">
            {p.imageUrl && (
                <img src={p.imageUrl} alt="" className="w-[40px] h-[40px] rounded-md object-cover shrink-0" />
            )}
            <div className="flex-1 min-w-0">
                <p className="m-0 text-[14px] font-semibold text-gray-900 truncate">{p.title}</p>
                <p className="m-0 text-[12px] text-gray-500">
                    List price {formatPrice(p.listPrice, currency)}
                </p>
            </div>
            {state.currentOffer !== null && state.currentOffer !== p.listPrice && (
                <div className="text-right shrink-0">
                    <p className="m-0 text-[11px] uppercase tracking-wide text-gray-500">Current offer</p>
                    <p className="m-0 text-[15px] font-bold text-brand-strong">
                        {formatPrice(state.currentOffer, currency)}
                    </p>
                </div>
            )}
        </div>
    );
}

function Message({
    message,
    canFeedback,
    onFeedback,
}: {
    message: ChatMessage;
    canFeedback?: boolean;
    onFeedback?: (rating: 'up' | 'down') => void;
}) {
    if (message.role === 'system') {
        return (
            <p className="self-center max-w-[90%] text-center text-[13px] italic text-gray-500 bg-gray-50 rounded-lg px-3 py-1.5">
                {message.content}
            </p>
        );
    }
    const mine = message.role === 'user';
    const showFeedback =
        !!canFeedback &&
        !message.streaming &&
        message.role === 'assistant' &&
        message.turnId != null;
    return (
        <div className={`flex flex-col gap-1 max-w-[85%] ${mine ? 'self-end items-end' : 'self-start items-start'}`}>
            <span className="text-[12px] font-semibold text-gray-500">
                {mine ? 'You' : AGENT_NAME}
            </span>
            <span
                className={`px-4 py-2 rounded-2xl whitespace-pre-wrap break-words ${
                    mine
                        ? 'bg-brand-strong text-white rounded-tr-sm'
                        : 'bg-gray-100 text-gray-800 rounded-tl-sm'
                } ${message.streaming ? 'streaming-caret' : ''}`}
            >
                {message.content}
            </span>
            {showFeedback && (
                <div className="flex items-center gap-1 text-[12px] text-gray-500">
                    {message.feedback ? (
                        <span>Thanks for the feedback</span>
                    ) : (
                        <span>Was this helpful?</span>
                    )}
                    <button
                        type="button"
                        aria-label="Helpful reply"
                        aria-pressed={message.feedback === 'up'}
                        onClick={() => onFeedback?.('up')}
                        className={`px-1.5 py-0.5 rounded cursor-pointer hover:bg-gray-100 ${
                            message.feedback === 'up' ? 'text-emerald-700 font-semibold' : ''
                        }`}
                    >
                        👍
                    </button>
                    <button
                        type="button"
                        aria-label="Unhelpful reply"
                        aria-pressed={message.feedback === 'down'}
                        onClick={() => onFeedback?.('down')}
                        className={`px-1.5 py-0.5 rounded cursor-pointer hover:bg-gray-100 ${
                            message.feedback === 'down' ? 'text-red-700 font-semibold' : ''
                        }`}
                    >
                        👎
                    </button>
                </div>
            )}
        </div>
    );
}

function TypingIndicator() {
    return (
        <div className="self-start flex flex-col gap-1 items-start">
            <span className="text-[12px] font-semibold text-gray-500">{AGENT_NAME}</span>
            <span className="typing-dots px-4 py-3 rounded-2xl rounded-tl-sm bg-gray-100" role="status">
                <span />
                <span />
                <span />
                <span className="sr-only">{AGENT_NAME} is typing</span>
            </span>
        </div>
    );
}

function Composer({
    state,
    controller,
    inputRef,
}: {
    state: ChatState;
    controller: ChatController;
    inputRef: { current: HTMLTextAreaElement | null };
}) {
    const [text, setText] = useState('');
    const ready =
        !!state.sessionId &&
        (state.connection === 'connected' || state.mode === 'rest');
    const canSend = ready && !state.awaitingReply && text.trim().length > 0;

    // grow with the content (up to max-h)
    useEffect(() => {
        const el = inputRef.current;
        if (!el) return;
        el.style.height = 'auto';
        // scrollHeight excludes the border; add it so no scrollbar appears
        el.style.height = `${el.scrollHeight + el.offsetHeight - el.clientHeight}px`;
    }, [text]);

    const submit = (e?: Event) => {
        e?.preventDefault();
        if (canSend && controller.send(text)) setText('');
    };

    return (
        <form onSubmit={submit} className="flex items-end gap-2 px-4 py-3 border-t border-gray-200">
            <textarea
                ref={inputRef}
                data-autofocus
                aria-label={`Message ${AGENT_NAME}`}
                rows={1}
                maxLength={MAX_MESSAGE_LENGTH}
                value={text}
                placeholder={ready ? 'Make an offer…' : 'Connecting…'}
                disabled={!ready}
                onInput={(e) => setText((e.target as HTMLTextAreaElement).value)}
                onKeyDown={(e) => {
                    // Enter sends, Shift+Enter adds a new line
                    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) submit(e);
                }}
                className="flex-1 resize-none max-h-[120px] overflow-y-auto rounded-xs border border-gray-300 bg-white px-4 py-2.5 text-[15px] text-gray-800 placeholder-gray-400 input-disable-effects focus:border-brand-strong disabled:bg-gray-50"
            />
            <button
                type="submit"
                disabled={!canSend}
                aria-label="Send message"
                className="inline-flex shrink-0 items-center justify-center rounded-full w-[42px] h-[42px] text-white bg-brand-strong hover:bg-brand disabled:bg-gray-300 cursor-pointer disabled:cursor-not-allowed transition-colors"
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m22 2-7 20-4-9-9-4Z" />
                    <path d="M22 2 11 13" />
                </svg>
            </button>
        </form>
    );
}

function DealConfirm({ state, controller }: { state: ChatState; controller: ChatController }) {
    const deal = state.pendingDeal!;
    const busy = state.awaitingReply;
    return (
        <div className="px-4 py-3 border-t border-gray-200 bg-brand-soft" role="group" aria-label="Offer confirmation">
            <p className="m-0 mb-3 text-center text-[15px] text-gray-800">
                I can do{' '}
                <strong className="text-brand-strong text-[18px]">
                    {formatPrice(deal.price, deal.currency || state.currency)}
                </strong>
                . Deal?
            </p>
            <div className="flex gap-3">
                <button
                    type="button"
                    disabled={busy}
                    data-autofocus
                    onClick={() => controller.confirmDeal()}
                    className="flex-1 py-3 rounded-lg bg-brand-strong hover:bg-brand text-white font-bold text-[15px] cursor-pointer disabled:opacity-60"
                >
                    {busy ? 'Confirming…' : 'Accept'}
                </button>
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => controller.rejectDeal()}
                    className="flex-1 py-3 rounded-lg border-2 border-gray-300 bg-white hover:bg-gray-50 text-gray-900 font-bold text-[15px] cursor-pointer disabled:opacity-60"
                >
                    Keep negotiating
                </button>
            </div>
        </div>
    );
}

function DealDone({
    state,
    controller,
    onClose,
}: {
    state: ChatState;
    controller: ChatController;
    onClose: () => void;
}) {
    const currency = state.currency ?? state.product?.currency;
    const list = state.product?.listPrice;
    const saved =
        list && state.finalPrice !== null && list > state.finalPrice
            ? list - state.finalPrice
            : null;
    const { checkout } = state;

    return (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 py-8 text-center bg-emerald-50 overflow-y-auto">
            <div className="w-[56px] h-[56px] rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700" aria-hidden="true">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                </svg>
            </div>
            <h3 className="m-0 text-[22px] font-bold text-emerald-800">It's a deal!</h3>
            {state.finalPrice !== null && (
                <p className="m-0 text-[16px] text-gray-800">
                    Your price:{' '}
                    <strong className="text-[20px]">{formatPrice(state.finalPrice, currency)}</strong>
                    {saved !== null && (
                        <span className="block text-[14px] text-emerald-700">
                            You save {formatPrice(saved, currency)}
                        </span>
                    )}
                </p>
            )}
            {checkout.state === 'ready' && checkout.url ? (
                <a
                    href={checkout.url}
                    data-autofocus
                    target="_blank"
                    rel="noopener"
                    onClick={() => {
                        controller.checkoutOpened();
                        setTimeout(onClose, 0);
                    }}
                    className="w-full py-3 rounded-lg bg-brand-strong hover:bg-brand text-white font-bold text-[16px] no-underline"
                >
                    Proceed to checkout
                </a>
            ) : checkout.state === 'error' ? (
                <Fragment>
                    <p role="alert" className="m-0 text-[14px] text-red-700">
                        We couldn't open checkout: {checkout.error}
                    </p>
                    <button
                        type="button"
                        data-autofocus
                        onClick={() => controller.prepareCheckout()}
                        className="w-full py-3 rounded-lg bg-brand-strong text-white font-bold text-[16px] cursor-pointer"
                    >
                        Try again
                    </button>
                </Fragment>
            ) : (
                <button
                    type="button"
                    disabled
                    className="w-full py-3 rounded-lg bg-brand-strong text-white font-bold text-[16px] opacity-60"
                >
                    Preparing your checkout…
                </button>
            )}
        </div>
    );
}

function Ended({ state, controller }: { state: ChatState; controller: ChatController }) {
    return (
        <div className="self-center flex flex-col items-center gap-3 mt-2 text-center">
            <p className="m-0 text-[14px] text-gray-600">
                {state.status === 'cancelled'
                    ? 'You ended this negotiation.'
                    : "No deal this time. The negotiation has ended."}
            </p>
            <button
                type="button"
                data-autofocus
                onClick={() => controller.restart()}
                className="px-4 py-2 rounded-lg bg-brand-strong hover:bg-brand text-white font-semibold text-[14px] cursor-pointer"
            >
                Start a new negotiation
            </button>
        </div>
    );
}
