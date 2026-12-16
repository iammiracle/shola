/**
 * ChatController against the chat contract v1 as apps/api actually serves it
 * (apps/api/docs/chat-contract.md). The event sequences below are the ones the
 * API sent in the end-to-end run; the socket is stubbed, `fetch` is stubbed.
 *
 *   npm test        (node --test, no browser, no API)
 */
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import {
    ChatController,
    MAX_MESSAGE_LENGTH,
    REST_ACCEPT_MESSAGE,
    REST_REJECT_MESSAGE,
} from '../src/chat/controller.ts';
import type { ChatOptions } from '../src/chat/controller.ts';

// ---- environment ---------------------------------------------------------------------------

const storage = new Map<string, string>();
(globalThis as any).localStorage = {
    getItem: (k: string) => (storage.has(k) ? storage.get(k)! : null),
    setItem: (k: string, v: string) => void storage.set(k, String(v)),
    removeItem: (k: string) => void storage.delete(k),
    clear: () => storage.clear(),
};

type Call = { method: string; url: string; body: any };
let calls: Call[] = [];
let respond: (call: Call) => { status?: number; data: any } = () => ({ data: null });

(globalThis as any).fetch = async (url: string, init: any = {}) => {
    const call = { method: init.method ?? 'GET', url, body: init.body ? JSON.parse(init.body) : undefined };
    calls.push(call);
    const { status = 200, data } = respond(call);
    return {
        ok: status >= 200 && status < 300,
        status,
        json: async () => (status < 300 ? { data } : { detail: data }),
    };
};

const flush = () => new Promise((r) => setTimeout(r, 0));

class StubSocket {
    handlers = new Map<string, ((...a: any[]) => void)[]>();
    sent: [string, any][] = [];
    connected = false;
    reachable = true;
    io = { removeAllListeners() {} };

    on(event: string, fn: (...a: any[]) => void) {
        this.handlers.set(event, [...(this.handlers.get(event) ?? []), fn]);
        return this;
    }
    onAny() {}
    removeAllListeners() {
        this.handlers.clear();
    }
    connect() {
        if (!this.reachable) return this;
        this.connected = true;
        this.fire('connect');
        return this;
    }
    disconnect() {
        this.connected = false;
        this.fire('disconnect', 'io client disconnect');
    }
    emit(event: string, payload: any) {
        this.sent.push([event, payload]);
    }
    /** Server -> client. */
    fire(event: string, ...args: any[]) {
        (this.handlers.get(event) ?? []).forEach((fn) => fn(...args));
    }
    last(event: string) {
        return [...this.sent].reverse().find(([e]) => e === event)?.[1];
    }
}

const API = 'http://api.test';
const STORE = 'f9cb5b906fde46';
const PRODUCT = '8941757989177';
const VARIANT = '47526031950137';
const SID = 'sess1';

function make(socket: StubSocket, extra: Partial<ChatOptions> = {}) {
    return new ChatController({
        apiUrl: API,
        storeSlug: STORE,
        productId: PRODUCT,
        variantId: VARIANT,
        ioFactory: () => socket as any,
        ...extra,
    });
}

/** What the API sends for one shopper message (streamed reply). */
function reply(socket: StubSocket, message: string, status: string, currentOffer: number) {
    socket.fire('bargain:message_received', { sessionId: SID, message: 'x', timestamp: '2026-11-09T13:26:05Z' });
    socket.fire('bargain:typing', { sessionId: SID, typing: true });
    for (const chunk of message.match(/\S+\s*/g) ?? []) socket.fire('bargain:ai_chunk', { sessionId: SID, chunk });
    socket.fire('bargain:typing', { sessionId: SID, typing: false });
    socket.fire('bargain:ai_response_complete', { sessionId: SID, message, status, currentOffer });
}

function started(socket: StubSocket) {
    socket.fire('bargain:session_started', {
        sessionId: SID,
        storeSlug: STORE,
        product: { id: PRODUCT, title: 'The Collection Snowboard: Liquid', listPrice: 749.95, currency: 'USD' },
        welcomeMessage: "Hi, I'm Bargain AI!",
        status: 'negotiating',
        currentOffer: 749.95,
    });
}

function toPending(socket: StubSocket, c: ChatController, price: number) {
    c.send(`OK, $${price} then`);
    reply(socket, `Great! I think we have a deal at $${price}.`, 'pending_confirmation', price);
    socket.fire('bargain:deal_confirmation_required', { sessionId: SID, price, currency: 'USD' });
}

const CHECKOUT_URL = 'https://demo-shop.myshopify.com/checkouts/tok';

beforeEach(() => {
    storage.clear();
    calls = [];
    respond = (call) =>
        call.url.endsWith('/checkout/') ? { data: { web_url: CHECKOUT_URL, token: 'tok' } } : { data: null };
});

// ---- socket flow -----------------------------------------------------------------------------

test('start, streamed reply, offer card', () => {
    const socket = new StubSocket();
    const c = make(socket);
    c.open();
    assert.deepEqual(socket.last('bargain:start'), { storeSlug: STORE, productId: PRODUCT, variantId: VARIANT });
    started(socket);
    assert.equal(c.state.product?.currency, 'USD');
    assert.equal(c.state.messages[0].content, "Hi, I'm Bargain AI!");

    c.send('Would you take $500?');
    reply(socket, 'Thanks for your offer. I can come down to $742.45.', 'negotiating', 742.45);
    assert.equal(c.state.currentOffer, 742.45);
    assert.equal(c.state.messages.at(-1)?.content, 'Thanks for your offer. I can come down to $742.45.');
    assert.equal(c.state.messages.at(-1)?.streaming, false);

    toPending(socket, c, 740);
    assert.deepEqual(c.state.pendingDeal, { price: 740, currency: 'USD' });
    assert.equal(c.state.status, 'pending_confirmation');
});

test('confirm_deal: closing line, then session_ended agreed, then checkout', async () => {
    const socket = new StubSocket();
    const c = make(socket);
    c.open();
    started(socket);
    toPending(socket, c, 738);

    c.confirmDeal();
    assert.deepEqual(socket.last('bargain:confirm_deal'), { sessionId: SID });
    // the API answers a button with ONE ai_chunk + ai_response_complete, then session_ended
    socket.fire('bargain:ai_chunk', { sessionId: SID, chunk: 'Wonderful! The deal is done at $738.00.' });
    socket.fire('bargain:ai_response_complete', {
        sessionId: SID, message: 'Wonderful! The deal is done at $738.00.', status: 'agreed', currentOffer: 738,
    });
    socket.fire('bargain:session_ended', { sessionId: SID, status: 'agreed', finalPrice: 738 });
    assert.equal(c.state.status, 'agreed');
    assert.equal(c.state.finalPrice, 738);
    assert.equal(c.state.messages.at(-1)?.content, 'Wonderful! The deal is done at $738.00.');

    await flush();
    const checkout = calls.find((x) => x.url.endsWith('/checkout/'))!;
    assert.equal(checkout.url, `${API}/api/v1/bargain/${STORE}/session/${SID}/checkout/`);
    assert.deepEqual(checkout.body, { variant_id: VARIANT });
    assert.deepEqual(c.state.checkout, { state: 'ready', url: CHECKOUT_URL });
});

test('reject_deal: keep negotiating line arrives as chunk + complete, composer comes back', () => {
    const socket = new StubSocket();
    const c = make(socket);
    c.open();
    started(socket);
    toPending(socket, c, 740);

    c.rejectDeal();
    assert.deepEqual(socket.last('bargain:reject_deal'), { sessionId: SID });
    assert.equal(c.state.status, 'deal_rejected');
    assert.equal(c.state.pendingDeal, null);
    socket.fire('bargain:ai_chunk', { sessionId: SID, chunk: "No problem! Let's continue negotiating." });
    socket.fire('bargain:ai_response_complete', {
        sessionId: SID, message: "No problem! Let's continue negotiating.", status: 'deal_rejected', currentOffer: 740,
    });
    assert.equal(c.state.pendingDeal, null);
    assert.equal(c.state.awaitingReply, false);
    assert.equal(c.state.messages.at(-1)?.content, "No problem! Let's continue negotiating.");

    // a new price reopens the negotiation
    toPending(socket, c, 738);
    assert.deepEqual(c.state.pendingDeal, { price: 738, currency: 'USD' });
});

test('reload after an agreed deal: resume restores the deal and gets the (same) checkout again', async () => {
    const first = new StubSocket();
    const a = make(first);
    a.open();
    started(first);
    toPending(first, a, 738);
    a.confirmDeal();
    first.fire('bargain:session_ended', { sessionId: SID, status: 'agreed', finalPrice: 738 });
    await flush();

    // page reload: a new controller, same localStorage
    calls = [];
    const socket = new StubSocket();
    const c = make(socket);
    assert.equal(c.state.sessionId, SID);
    c.open();
    assert.deepEqual(socket.last('bargain:resume'), { storeSlug: STORE, sessionId: SID });
    socket.fire('bargain:session_state', {
        sessionId: SID,
        messages: [{ role: 'assistant', content: "Hi, I'm Bargain AI!", timestamp: '2026-11-09T13:26:05Z' }],
        status: 'agreed',
        currentOffer: 738,
        finalPrice: 738,
    });
    assert.equal(c.state.status, 'agreed');
    assert.equal(c.state.finalPrice, 738);
    assert.equal(c.state.currency, 'USD'); // session_state has no currency: kept from the stored product
    await flush();
    assert.equal(calls.filter((x) => x.url.endsWith('/checkout/')).length, 1);
    assert.deepEqual(c.state.checkout, { state: 'ready', url: CHECKOUT_URL });
});

test('cancel: session_ended cancelled forgets the session; a repeated final status is harmless', () => {
    const socket = new StubSocket();
    const c = make(socket);
    c.open();
    started(socket);
    c.cancel();
    assert.deepEqual(socket.last('bargain:cancel'), { sessionId: SID });
    socket.fire('bargain:session_ended', { sessionId: SID, status: 'cancelled' });
    assert.equal(c.state.status, 'cancelled');
    assert.equal(storage.size, 0);
    // cancel on an already ended session: the API repeats its final status
    socket.fire('bargain:session_ended', { sessionId: SID, status: 'cancelled' });
    assert.equal(c.state.status, 'cancelled');
});

test('messages are capped at the API limit', () => {
    const socket = new StubSocket();
    const c = make(socket);
    c.open();
    started(socket);
    c.send('a'.repeat(MAX_MESSAGE_LENGTH + 500));
    assert.equal(socket.last('bargain:message').message.length, MAX_MESSAGE_LENGTH);
    assert.equal(c.state.messages.at(-1)?.content.length, MAX_MESSAGE_LENGTH);
});

// ---- REST fallback ---------------------------------------------------------------------------

/** REST session as the API returns it (public schema: no floor). */
function restSession(over: Record<string, unknown> = {}) {
    return {
        slug: 'rest1',
        truce: 0,
        chats: [
            { role: 'system', content: '' },
            { role: 'user', content: "I'm interested" },
            { role: 'assistant', content: 'Of course!' },
            { role: 'assistant', content: "Hi, I'm Bargain AI!" },
        ],
        item: { item_name: 'The Collection Snowboard: Liquid', item_url: null, retail_price: 749.95 },
        product_id: PRODUCT,
        variant_id: VARIANT,
        negotiation_status: 'negotiating',
        current_offer: 749.95,
        final_price: null,
        currency: 'USD',
        ...over,
    };
}

test('REST fallback: product, offer card, Accept as a typed yes, agreed deal with currency', async () => {
    const socket = new StubSocket();
    socket.reachable = false;
    let next = restSession();
    respond = (call) =>
        call.url.endsWith('/checkout/') ? { data: { web_url: CHECKOUT_URL } } : { data: next };
    const c = make(socket, { ruleSlug: '2664ac42bba148' });
    c.open();
    socket.fire('connect_error', new Error('timeout'));
    socket.fire('connect_error', new Error('timeout'));
    assert.equal(c.state.mode, 'rest');
    await flush();
    assert.deepEqual(calls[0], {
        method: 'POST',
        url: `${API}/api/v1/bargain/${STORE}/session/create/`,
        body: { rule_slug: '2664ac42bba148', product_id: PRODUCT, variant_id: VARIANT },
    });
    assert.deepEqual(c.state.product, {
        id: PRODUCT, title: 'The Collection Snowboard: Liquid', listPrice: 749.95, currency: 'USD',
    });
    assert.equal(c.state.currentOffer, 749.95);

    next = restSession({ negotiation_status: 'pending_confirmation', current_offer: 745 });
    c.send('$745 then');
    await flush();
    assert.deepEqual(c.state.pendingDeal, { price: 745, currency: 'USD' });

    next = restSession({ negotiation_status: 'agreed', current_offer: 745, final_price: 745, truce: 745 });
    c.confirmDeal();
    await flush();
    const patch = calls.filter((x) => x.method === 'PATCH').at(-1)!;
    assert.deepEqual(patch.body, { chats: [{ role: 'user', content: REST_ACCEPT_MESSAGE }] });
    assert.equal(c.state.status, 'agreed');
    assert.equal(c.state.finalPrice, 745);
    assert.equal(c.state.currency, 'USD');
    await flush();
    assert.deepEqual(c.state.checkout, { state: 'ready', url: CHECKOUT_URL });
});

test('REST fallback needs only ruleSlug (no variant id)', async () => {
    const socket = new StubSocket();
    socket.reachable = false;
    const next = restSession({ variant_id: null });
    respond = () => ({ data: next });
    const c = make(socket, {
        ruleSlug: '2664ac42bba148',
        variantId: undefined,
    });
    c.open();
    socket.fire('connect_error', new Error('timeout'));
    socket.fire('connect_error', new Error('timeout'));
    assert.equal(c.state.mode, 'rest');
    await flush();
    assert.deepEqual(calls[0], {
        method: 'POST',
        url: `${API}/api/v1/bargain/${STORE}/session/create/`,
        body: { rule_slug: '2664ac42bba148', product_id: PRODUCT },
    });
    assert.equal(c.state.product?.id, PRODUCT);
});

test('REST fallback: Keep negotiating as a typed no; failed ends the session', async () => {
    const socket = new StubSocket();
    socket.reachable = false;
    let next = restSession({ negotiation_status: 'pending_confirmation', current_offer: 745 });
    respond = () => ({ data: next });
    const c = make(socket, { ruleSlug: '2664ac42bba148' });
    c.open();
    socket.fire('connect_error', new Error('timeout'));
    socket.fire('connect_error', new Error('timeout'));
    await flush();
    assert.ok(c.state.pendingDeal);

    next = restSession({ negotiation_status: 'deal_rejected', current_offer: 745 });
    c.rejectDeal();
    await flush();
    const patch = calls.filter((x) => x.method === 'PATCH').at(-1)!;
    assert.deepEqual(patch.body, { chats: [{ role: 'user', content: REST_REJECT_MESSAGE }] });
    assert.equal(c.state.status, 'deal_rejected');
    assert.equal(c.state.pendingDeal, null);

    next = restSession({ negotiation_status: 'failed', current_offer: 745 });
    c.send('Not interested, bye');
    await flush();
    assert.equal(c.state.status, 'failed');
    assert.equal(storage.size, 0);
});

test('feedback: turnId from ai_response_complete, sendFeedback emits bargain:feedback', () => {
    const socket = new StubSocket();
    const c = make(socket);
    c.open();
    started(socket);
    c.send('Would you take $500?');
    socket.fire('bargain:ai_chunk', { sessionId: SID, chunk: 'Thanks for your offer.' });
    socket.fire('bargain:ai_response_complete', {
        sessionId: SID, message: 'Thanks for your offer.', status: 'negotiating', currentOffer: 742.45, turnId: 42,
    });
    const msg = c.state.messages.at(-1)!;
    assert.equal(msg.turnId, 42);
    assert.equal(c.sendFeedback(msg.id, 'up'), true);
    assert.deepEqual(socket.last('bargain:feedback'), { sessionId: SID, turnId: 42, rating: 'up' });
    assert.equal(c.state.messages.at(-1)?.feedback, 'up');
});
