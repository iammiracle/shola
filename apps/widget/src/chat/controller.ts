import { io } from 'socket.io-client';
import type { Socket, ManagerOptions, SocketOptions } from 'socket.io-client';
import { ApiClient } from '../services/apiClient';
import type { RestChat, RestSession } from '../services/apiClient';
import type { BargainWidgetEvent } from '../models';

/**
 * Chat state machine for one product's negotiation.
 *
 * Speaks the Bargain real-time chat contract (v1) over Socket.IO:
 *   client -> server: bargain:start | resume | message | confirm_deal | reject_deal | cancel
 *   server -> client: bargain:session_started | session_state | message_received | typing |
 *                     ai_chunk | ai_response_complete | deal_confirmation_required |
 *                     session_ended | error
 * and falls back to the REST chat endpoints (non-streaming) when the socket
 * can't connect at all. Checkout after an agreed deal always uses REST.
 *
 * Framework-free on purpose: the Preact hook (useChat.ts) only subscribes.
 */

export type SessionStatus =
    | 'negotiating'
    | 'pending_confirmation'
    | 'deal_rejected'
    | 'agreed'
    | 'failed'
    | 'cancelled';

export type Connection =
    | 'idle'
    | 'connecting'
    | 'connected'
    | 'reconnecting'
    | 'offline';

export interface ChatMessage {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp?: string;
    /** Assistant reply still being streamed (ai_chunk). */
    streaming?: boolean;
    /** Server turn id (ai_response_complete), used for feedback. */
    turnId?: number | null;
    /** Shopper feedback on this reply. */
    feedback?: 'up' | 'down' | null;
}

export interface Product {
    id: string;
    title: string;
    listPrice: number;
    currency: string;
    imageUrl?: string;
}

export interface ChatState {
    connection: Connection;
    /** `rest` once the socket failed to connect and we fell back. */
    mode: 'socket' | 'rest';
    sessionId: string | null;
    status: SessionStatus | null;
    product: Product | null;
    messages: ChatMessage[];
    /** Server says the negotiator is typing. */
    typing: boolean;
    /** A shopper message is waiting for its reply. */
    awaitingReply: boolean;
    /** Waiting for session_started / session_state. */
    starting: boolean;
    currentOffer: number | null;
    currency: string | null;
    pendingDeal: { price: number; currency: string } | null;
    finalPrice: number | null;
    checkout: {
        state: 'idle' | 'loading' | 'ready' | 'error';
        url?: string;
        error?: string;
    };
    error: string | null;
}

export interface ChatOptions {
    apiUrl: string;
    storeSlug: string;
    productId: string;
    variantId?: string;
    customerId?: string;
    /** Needed only for the REST fallback (session create). */
    ruleSlug?: string;
    debug?: boolean;
    emit?: (event: Omit<BargainWidgetEvent, 'productId'>) => void;
    /** Injected in tests. */
    ioFactory?: (
        url: string,
        opts: Partial<ManagerOptions & SocketOptions>
    ) => Socket;
}

const TERMINAL: SessionStatus[] = ['agreed', 'failed', 'cancelled'];
const STATUSES: SessionStatus[] = [
    'negotiating',
    'pending_confirmation',
    'deal_rejected',
    ...TERMINAL,
];
/** The API truncates longer messages (contract v1). */
export const MAX_MESSAGE_LENGTH = 1000;
/** What Accept / Keep negotiating send in REST mode (the API reads a typed yes / no on a pending offer). */
export const REST_ACCEPT_MESSAGE = 'Yes, I accept.';
export const REST_REJECT_MESSAGE = "No, let's keep negotiating.";
const isTerminal = (s: SessionStatus | null) => !!s && TERMINAL.indexOf(s) !== -1;
/** Connect failures (before ever connecting) before falling back to REST. */
const FALLBACK_AFTER_FAILURES = 2;

let nextId = 0;
const newId = () => `m${++nextId}`;

/** `currentOffer` is a price; accept `{ price }` too, to be lenient. */
function toPrice(value: unknown): number | null {
    if (value === null || value === undefined || value === '') return null;
    const n =
        typeof value === 'object'
            ? Number((value as { price?: unknown }).price)
            : Number(value);
    return isFinite(n) ? n : null;
}

const initialState = (): ChatState => ({
    connection: 'idle',
    mode: 'socket',
    sessionId: null,
    status: null,
    product: null,
    messages: [],
    typing: false,
    awaitingReply: false,
    starting: false,
    currentOffer: null,
    currency: null,
    pendingDeal: null,
    finalPrice: null,
    checkout: { state: 'idle' },
    error: null,
});

export class ChatController {
    state: ChatState = initialState();

    private readonly opts: ChatOptions;
    private readonly api: ApiClient;
    private readonly storageKey: string;
    private readonly listeners = new Set<(s: ChatState) => void>();
    private socket: Socket | null = null;
    private everConnected = false;
    private connectFailures = 0;
    private resumePending = false;

    constructor(opts: ChatOptions) {
        this.opts = opts;
        this.api = new ApiClient(opts.apiUrl, opts.debug);
        this.storageKey = `bargain:session:${opts.storeSlug}:${opts.productId}`;
        const stored = this.readStored();
        if (stored) {
            this.state.sessionId = stored.sessionId;
            this.state.product = stored.product ?? null;
            this.state.currency = stored.product?.currency ?? null;
        }
    }

    // ---- subscription -------------------------------------------------

    subscribe(fn: (s: ChatState) => void) {
        this.listeners.add(fn);
        return () => {
            this.listeners.delete(fn);
        };
    }

    private set(patch: Partial<ChatState>) {
        this.state = { ...this.state, ...patch };
        this.listeners.forEach((fn) => fn(this.state));
    }

    private emit(event: Omit<BargainWidgetEvent, 'productId'>) {
        try {
            this.opts.emit?.(event);
        } catch (e) {
            console.error('[Bargain] onEvent handler failed', e);
        }
    }

    private log(...args: unknown[]) {
        if (this.opts.debug) console.log('[Bargain]', ...args);
    }

    // ---- session persistence (per store + product) ---------------------

    private readStored(): { sessionId: string; product?: Product } | null {
        try {
            const raw = localStorage.getItem(this.storageKey);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return parsed?.sessionId ? parsed : null;
        } catch (e) {
            return null;
        }
    }

    private store(sessionId: string | null) {
        try {
            if (sessionId) {
                localStorage.setItem(
                    this.storageKey,
                    JSON.stringify({ sessionId, product: this.state.product })
                );
            } else {
                localStorage.removeItem(this.storageKey);
            }
        } catch (e) {
            // storage blocked (private mode / sandboxed iframe): no resume
        }
    }

    // ---- lifecycle ----------------------------------------------------

    /** Called when the chat panel opens. */
    open() {
        if (this.state.mode === 'rest') {
            if (!this.state.sessionId || !this.state.messages.length) {
                this.restStart();
            }
            return;
        }
        this.connectSocket();
    }

    /** Called when the chat panel closes: drop the socket, keep the session for resume. */
    close() {
        if (this.socket) {
            this.socket.disconnect();
        }
        this.set({ connection: 'idle', typing: false });
    }

    destroy() {
        if (this.socket) {
            this.socket.removeAllListeners();
            this.socket.io.removeAllListeners();
            this.socket.disconnect();
            this.socket = null;
        }
        this.listeners.clear();
    }

    /** Retry after an error (reconnect, or start over if the session ended). */
    retry() {
        this.set({ error: null });
        if (this.state.mode === 'rest') {
            this.restStart();
        } else if (!this.socket?.connected) {
            this.connectSocket();
        } else if (!this.state.sessionId) {
            this.startOrResume();
        }
    }

    dismissError() {
        this.set({ error: null });
    }

    /** Start a fresh negotiation (after failed / cancelled). */
    restart() {
        this.store(null);
        const { connection, mode, product } = this.state;
        this.state = { ...initialState(), connection, mode, product };
        this.set({});
        if (mode === 'rest') {
            this.restStart();
        } else if (this.socket?.connected) {
            this.startOrResume();
        } else {
            this.connectSocket();
        }
    }

    // ---- shopper actions ----------------------------------------------

    send(text: string) {
        const message = text.trim().slice(0, MAX_MESSAGE_LENGTH);
        const { sessionId, status } = this.state;
        if (!message || !sessionId || isTerminal(status)) {
            return false;
        }
        this.set({
            messages: [
                ...this.state.messages,
                {
                    id: newId(),
                    role: 'user',
                    content: message,
                    timestamp: new Date().toISOString(),
                },
            ],
            awaitingReply: true,
            error: null,
        });
        if (this.state.mode === 'rest') {
            this.restSend(sessionId, message);
        } else {
            this.socketEmit('bargain:message', { sessionId, message });
        }
        return true;
    }

    confirmDeal() {
        const { sessionId, pendingDeal } = this.state;
        if (!sessionId || !pendingDeal) return;
        if (this.state.mode === 'rest') {
            // no deal endpoint in REST: a typed acceptance confirms the pending offer
            this.set({ pendingDeal: null });
            this.send(REST_ACCEPT_MESSAGE);
            return;
        }
        this.socketEmit('bargain:confirm_deal', { sessionId });
        this.set({ awaitingReply: true });
    }

    /** Local-only notice in the conversation (not sent, not in the server history). */
    private notice(content: string) {
        return [
            ...this.state.messages,
            { id: newId(), role: 'system' as const, content, timestamp: new Date().toISOString() },
        ];
    }

    rejectDeal() {
        const { sessionId } = this.state;
        if (!sessionId) return;
        if (this.state.mode === 'rest') {
            this.set({ pendingDeal: null, status: 'deal_rejected' });
            this.send(REST_REJECT_MESSAGE);
            return;
        }
        this.socketEmit('bargain:reject_deal', { sessionId });
        // The negotiator's follow-up arrives as typing / ai_chunk / ai_response_complete
        this.set({
            pendingDeal: null,
            status: 'deal_rejected',
            messages: this.notice('You chose to keep negotiating.'),
        });
    }

    /** End the negotiation. */
    cancel() {
        const { sessionId } = this.state;
        if (!sessionId) return;
        if (this.state.mode === 'rest' || !this.socket?.connected) {
            // No REST cancel endpoint: just forget the session locally.
            this.ended('cancelled');
            return;
        }
        this.socketEmit('bargain:cancel', { sessionId });
    }

    /** Fetch the checkout URL for the agreed deal (REST endpoint). */
    async prepareCheckout() {
        const { sessionId, checkout } = this.state;
        if (!sessionId || checkout.state === 'loading') return;
        this.set({ checkout: { state: 'loading' } });
        try {
            const url = await this.api.checkout(
                this.opts.storeSlug,
                sessionId,
                this.opts.variantId ?? ''
            );
            this.set({ checkout: { state: 'ready', url } });
        } catch (e: any) {
            this.set({
                checkout: {
                    state: 'error',
                    error: e?.message || 'Checkout failed',
                },
            });
        }
    }

    /** The shopper is leaving for checkout: the session is done. */
    checkoutOpened() {
        this.emit({
            type: 'checkout',
            sessionId: this.state.sessionId,
            url: this.state.checkout.url,
            price: this.state.finalPrice ?? undefined,
        });
        this.store(null);
    }

    // ---- socket -------------------------------------------------------

    private connectSocket() {
        if (!this.socket) {
            const factory = this.opts.ioFactory ?? io;
            this.socket = factory(this.opts.apiUrl, {
                path: '/socket.io',
                // WebSocket first (no sticky sessions needed); fall back to
                // long-polling where WebSockets are blocked (proxies)
                transports: ['websocket', 'polling'],
                tryAllTransports: true,
                autoConnect: false,
                reconnection: true,
                reconnectionDelay: 1000,
                reconnectionDelayMax: 5000,
                timeout: 8000,
                withCredentials: false,
            });
            this.bindSocket(this.socket);
        }
        if (!this.socket.connected) {
            this.set({
                connection: this.everConnected ? 'reconnecting' : 'connecting',
            });
            this.socket.connect();
        }
    }

    private socketEmit(event: string, payload: object) {
        this.log('->', event, payload);
        if (!this.socket?.connected) {
            this.set({
                awaitingReply: false,
                error: "You're offline. Reconnecting…",
            });
            return;
        }
        this.socket.emit(event, payload);
    }

    private startOrResume() {
        const { sessionId } = this.state;
        this.set({ starting: true });
        if (sessionId) {
            this.resumePending = true;
            this.socketEmit('bargain:resume', {
                storeSlug: this.opts.storeSlug,
                sessionId,
            });
        } else {
            const payload: Record<string, string> = {
                storeSlug: this.opts.storeSlug,
                productId: this.opts.productId,
            };
            if (this.opts.variantId) payload.variantId = this.opts.variantId;
            if (this.opts.customerId) payload.customerId = this.opts.customerId;
            this.socketEmit('bargain:start', payload);
        }
    }

    /** Ignore events for another session (stale tab / previous session). */
    private mine(data: { sessionId?: string } | undefined) {
        return !data?.sessionId || data.sessionId === this.state.sessionId;
    }

    private bindSocket(socket: Socket) {
        if (this.opts.debug) {
            socket.onAny((event, ...args) => this.log('<-', event, ...args));
        }

        socket.on('connect', () => {
            this.everConnected = true;
            this.connectFailures = 0;
            const offline = this.state.error && this.state.connection !== 'connected';
            this.set({
                connection: 'connected',
                error: offline ? null : this.state.error,
            });
            this.startOrResume();
        });

        socket.on('connect_error', (err: Error) => {
            this.log('connect_error', err?.message);
            if (this.everConnected) {
                this.set({ connection: 'reconnecting' });
                return;
            }
            this.connectFailures += 1;
            if (this.connectFailures < FALLBACK_AFTER_FAILURES) return;
            if (this.canUseRest()) {
                this.fallBackToRest();
            } else if (this.state.connection !== 'offline') {
                // keep retrying in the background (socket.io reconnection)
                this.set({
                    connection: 'offline',
                    starting: false,
                    error: "We can't reach Bargain right now. Retrying…",
                });
                this.emit({ type: 'error', error: 'connect_failed' });
            }
        });

        socket.on('disconnect', (reason: string) => {
            this.log('disconnect', reason);
            const streaming = this.state.messages.some((m) => m.streaming);
            this.set({
                connection:
                    reason === 'io client disconnect' ? 'idle' : 'reconnecting',
                typing: false,
                awaitingReply: false,
                // a half-streamed reply is replaced by session_state on resume
                messages: streaming
                    ? this.state.messages.filter((m) => !m.streaming)
                    : this.state.messages,
            });
            if (reason === 'io server disconnect') {
                // the server kicked us: socket.io won't retry on its own
                socket.connect();
            }
        });

        socket.on('bargain:session_started', (data: any) => {
            if (!data?.sessionId) return;
            const product: Product | null = data.product
                ? {
                      id: String(data.product.id ?? this.opts.productId),
                      title: data.product.title,
                      listPrice: Number(data.product.listPrice),
                      currency: data.product.currency,
                      imageUrl: data.product.imageUrl,
                  }
                : this.state.product;
            this.resumePending = false;
            this.set({
                sessionId: data.sessionId,
                product,
                currency: product?.currency ?? this.state.currency,
                status: data.status ?? 'negotiating',
                currentOffer: toPrice(data.currentOffer),
                messages: data.welcomeMessage
                    ? [
                          {
                              id: newId(),
                              role: 'assistant',
                              content: data.welcomeMessage,
                              timestamp: new Date().toISOString(),
                          },
                      ]
                    : [],
                starting: false,
                awaitingReply: false,
                pendingDeal: null,
                finalPrice: null,
                checkout: { state: 'idle' },
                error: null,
            });
            this.store(data.sessionId);
            this.emit({ type: 'session', sessionId: data.sessionId });
        });

        socket.on('bargain:session_state', (data: any) => {
            if (!data?.sessionId || !this.mine(data)) return;
            this.resumePending = false;
            const status: SessionStatus = data.status ?? 'negotiating';
            const currentOffer = toPrice(data.currentOffer);
            const messages: ChatMessage[] = (data.messages ?? [])
                .filter((m: any) => m && (m.role === 'user' || m.role === 'assistant'))
                .map((m: any) => ({
                    id: newId(),
                    role: m.role,
                    content: String(m.content ?? ''),
                    timestamp: m.timestamp,
                }));
            this.set({
                sessionId: data.sessionId,
                status,
                currentOffer,
                messages,
                starting: false,
                typing: false,
                awaitingReply: false,
                finalPrice: toPrice(data.finalPrice),
                pendingDeal:
                    status === 'pending_confirmation' && currentOffer !== null
                        ? { price: currentOffer, currency: this.state.currency ?? '' }
                        : null,
                error: null,
            });
            if (isTerminal(status)) {
                this.ended(status, toPrice(data.finalPrice), true);
            }
        });

        socket.on('bargain:message_received', (data: any) => {
            if (!this.mine(data)) return;
            this.set({ awaitingReply: true });
        });

        socket.on('bargain:typing', (data: any) => {
            if (!this.mine(data)) return;
            this.set({ typing: !!data?.typing });
        });

        socket.on('bargain:ai_chunk', (data: any) => {
            if (!this.mine(data) || typeof data?.chunk !== 'string') return;
            const messages = this.state.messages.slice();
            const last = messages[messages.length - 1];
            if (last && last.role === 'assistant' && last.streaming) {
                messages[messages.length - 1] = {
                    ...last,
                    content: last.content + data.chunk,
                };
            } else {
                messages.push({
                    id: newId(),
                    role: 'assistant',
                    content: data.chunk,
                    timestamp: new Date().toISOString(),
                    streaming: true,
                });
            }
            this.set({ messages });
        });

        socket.on('bargain:ai_response_complete', (data: any) => {
            if (!this.mine(data)) return;
            const messages = this.state.messages.slice();
            const last = messages[messages.length - 1];
            const content = typeof data?.message === 'string' ? data.message : '';
            const turnId = typeof data?.turnId === 'number' ? data.turnId : null;
            if (last && last.role === 'assistant' && last.streaming) {
                // the complete message is authoritative over the streamed chunks
                messages[messages.length - 1] = {
                    ...last,
                    content: content || last.content,
                    streaming: false,
                    turnId: turnId ?? last.turnId ?? null,
                };
            } else if (content) {
                messages.push({
                    id: newId(),
                    role: 'assistant',
                    content,
                    timestamp: new Date().toISOString(),
                    turnId,
                });
            }
            const status: SessionStatus = data?.status ?? this.state.status;
            this.set({
                messages,
                typing: false,
                awaitingReply: false,
                status,
                currentOffer:
                    data && 'currentOffer' in data
                        ? toPrice(data.currentOffer)
                        : this.state.currentOffer,
                pendingDeal:
                    status === 'pending_confirmation' ? this.state.pendingDeal : null,
            });
        });

        socket.on('bargain:deal_confirmation_required', (data: any) => {
            if (!this.mine(data)) return;
            const price = toPrice(data?.price);
            if (price === null) return;
            const currency = data?.currency || this.state.currency || '';
            this.set({
                status: 'pending_confirmation',
                pendingDeal: { price, currency },
                currentOffer: price,
                currency,
                awaitingReply: false,
                typing: false,
            });
            this.emit({
                type: 'deal',
                sessionId: this.state.sessionId,
                price,
                currency,
            });
        });

        socket.on('bargain:session_ended', (data: any) => {
            if (!this.mine(data)) return;
            this.ended(data?.status ?? 'failed', toPrice(data?.finalPrice));
        });

        socket.on('bargain:error', (data: any) => {
            if (!this.mine(data)) return;
            const error = String(data?.error || 'Something went wrong');
            if (this.resumePending) {
                // stored session can't be resumed (expired / unknown): start fresh
                this.log('resume failed:', error);
                this.resumePending = false;
                this.store(null);
                this.set({ sessionId: null, messages: [] });
                this.startOrResume();
                return;
            }
            const messages = this.state.messages.filter((m) => !m.streaming);
            this.set({
                error,
                messages,
                typing: false,
                awaitingReply: false,
                starting: false,
            });
            this.emit({ type: 'error', sessionId: this.state.sessionId, error });
        });
    }

    /** Send thumbs up/down for one assistant reply (Socket.IO only). */
    sendFeedback(messageId: string, rating: 'up' | 'down'): boolean {
        const { sessionId } = this.state;
        const message = this.state.messages.find((m) => m.id === messageId);
        if (!sessionId || !message || message.role !== 'assistant' || message.turnId == null) return false;
        if (this.state.mode !== 'socket' || !this.socket?.connected) return false;
        this.socketEmit('bargain:feedback', {
            sessionId,
            turnId: message.turnId,
            rating,
        });
        this.set({
            messages: this.state.messages.map((m) =>
                m.id === messageId ? { ...m, feedback: rating } : m
            ),
        });
        return true;
    }

    /** Terminal status: agreed -> checkout; failed / cancelled -> forget the session. */
    private ended(status: SessionStatus, finalPrice?: number | null, quiet = false) {
        const agreed = status === 'agreed';
        const price = agreed
            ? finalPrice ?? this.state.pendingDeal?.price ?? this.state.currentOffer
            : null;
        this.set({
            status,
            finalPrice: price,
            pendingDeal: null,
            typing: false,
            awaitingReply: false,
            starting: false,
            messages: this.state.messages.map((m) =>
                m.streaming ? { ...m, streaming: false } : m
            ),
        });
        if (!agreed) {
            this.store(null);
        }
        if (!quiet) {
            this.emit({
                type: 'ended',
                sessionId: this.state.sessionId,
                status,
                price: price ?? undefined,
                currency: this.state.currency ?? undefined,
            });
        }
        if (agreed && this.state.checkout.state === 'idle') {
            this.prepareCheckout();
        }
    }

    // ---- REST fallback --------------------------------------------------

    private canUseRest() {
        return !!this.opts.ruleSlug;
    }

    private fallBackToRest() {
        this.log('socket unavailable, falling back to REST');
        if (this.socket) {
            this.socket.removeAllListeners();
            this.socket.io.removeAllListeners();
            this.socket.disconnect();
            this.socket = null;
        }
        this.set({ mode: 'rest', connection: 'connected', error: null });
        this.restStart();
    }

    private applyRest(session: RestSession) {
        // the first 3 chats are the negotiator's setup prompt (same as the old widget)
        const messages: ChatMessage[] = (session.chats ?? [])
            .slice(3)
            .filter((c: RestChat) => c.role === 'user' || c.role === 'assistant')
            .map((c: RestChat) => ({
                id: newId(),
                role: c.role as 'user' | 'assistant',
                content: c.content,
                timestamp: c.timestamp,
            }));
        const truce = Number(session.truce) || 0;
        const currency = session.currency || this.state.currency || '';
        const product: Product | null = session.item
            ? {
                  id: String(session.product_id ?? this.opts.productId),
                  title: session.item.item_name,
                  listPrice: Number(session.item.retail_price),
                  currency,
              }
            : this.state.product;
        // sessions from before the negotiation engine have no status: truce > 0 means agreed
        const raw = session.negotiation_status as SessionStatus | undefined;
        const status: SessionStatus =
            raw && STATUSES.indexOf(raw) !== -1 ? raw : truce > 0 ? 'agreed' : 'negotiating';
        const currentOffer = toPrice(session.current_offer) ?? this.state.currentOffer;
        this.set({
            sessionId: session.slug,
            product,
            currency: currency || null,
            messages,
            status,
            currentOffer,
            pendingDeal:
                status === 'pending_confirmation' && currentOffer !== null
                    ? { price: currentOffer, currency }
                    : null,
            starting: false,
            awaitingReply: false,
        });
        this.store(session.slug);
        if (isTerminal(status)) {
            this.ended(status, toPrice(session.final_price) ?? (truce > 0 ? truce : null));
        }
    }

    private async restStart() {
        const { storeSlug, ruleSlug, productId, variantId } = this.opts;
        this.set({ starting: true, error: null });
        const stored = this.state.sessionId;
        if (stored) {
            try {
                this.applyRest(await this.api.getSession(storeSlug, stored));
                return;
            } catch (e) {
                this.store(null);
            }
        }
        try {
            const session = await this.api.createSession(
                storeSlug,
                ruleSlug ?? '',
                productId,
                variantId
            );
            this.applyRest(session);
            this.emit({ type: 'session', sessionId: session.slug });
        } catch (e: any) {
            this.set({
                starting: false,
                error: e?.message || "Couldn't start the negotiation",
            });
            this.emit({ type: 'error', error: 'session_create_failed' });
        }
    }

    private async restSend(sessionId: string, message: string) {
        try {
            this.applyRest(
                await this.api.sendMessage(this.opts.storeSlug, sessionId, message)
            );
        } catch (e: any) {
            this.set({
                awaitingReply: false,
                error: e?.message || "Your message couldn't be sent",
            });
        }
    }
}
