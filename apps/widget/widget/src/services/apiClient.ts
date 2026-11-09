import { restBase } from '../config';

/** A chat entry as stored by the REST API (`session.chats`). */
export interface RestChat {
    role: string;
    content: string;
    timestamp?: string;
}

export interface RestSession {
    slug: string;
    chats?: RestChat[];
    truce?: number;
}

export class ApiError extends Error {
    status?: number;

    constructor(message: string, status?: number) {
        super(message);
        this.status = status;
    }
}

/**
 * Bargain REST API (`/api/v1/bargain/{store_slug}/session/...`).
 *
 * Used for checkout after a deal (always), and for the whole chat only when
 * the Socket.IO connection can't be established (fallback, non-streaming).
 */
export class ApiClient {
    private readonly base: string;
    private readonly debug: boolean;

    constructor(apiUrl: string, debug = false) {
        this.base = restBase(apiUrl);
        this.debug = debug;
    }

    createSession(
        storeSlug: string,
        ruleSlug: string,
        productId: string,
        variantId: string
    ) {
        return this.call<RestSession>(
            `/bargain/${storeSlug}/session/create/`,
            'POST',
            { rule_slug: ruleSlug, product_id: productId, variant_id: variantId }
        );
    }

    getSession(storeSlug: string, sessionId: string) {
        return this.call<RestSession>(
            `/bargain/${storeSlug}/session/${sessionId}/`,
            'GET'
        );
    }

    sendMessage(storeSlug: string, sessionId: string, content: string) {
        return this.call<RestSession>(
            `/bargain/${storeSlug}/session/${sessionId}/update/`,
            'PATCH',
            { chats: [{ role: 'user', content }] }
        );
    }

    /** Creates the Shopify checkout with the agreed discount; returns its URL. */
    async checkout(
        storeSlug: string,
        sessionId: string,
        variantId: string
    ): Promise<string> {
        const data = await this.call<{ web_url?: string }>(
            `/bargain/${storeSlug}/session/${sessionId}/checkout/`,
            'POST',
            { variant_id: variantId }
        );
        if (!data?.web_url) {
            throw new ApiError('Checkout URL missing from response');
        }
        return data.web_url;
    }

    private async call<T>(
        path: string,
        method: 'GET' | 'POST' | 'PATCH',
        body?: unknown
    ): Promise<T> {
        const res = await fetch(this.base + path, {
            method,
            headers: body ? { 'Content-Type': 'application/json' } : {},
            body: body ? JSON.stringify(body) : undefined,
        });
        let json: any = null;
        try {
            json = await res.json();
        } catch (e) {
            // empty / non-JSON body
        }
        if (!res.ok) {
            if (this.debug) {
                console.info('[Bargain] API error', method, path, res.status, json);
            }
            throw new ApiError(
                json?.detail || json?.message || `Request failed (${res.status})`,
                res.status
            );
        }
        return json?.data as T;
    }
}
