import type { Stage } from './config';

/** Options for `window.Bargain.init()` (generic embed, any website). */
export interface BargainInitOptions {
    /** Bargain store slug (from the merchant dashboard). */
    storeSlug: string;
    /** Product being negotiated (the id the store's rule lists). */
    productId: string | number;
    /** Variant or SKU, if the product has one. Passed to the session and checkout. */
    variantId?: string | number;
    /** Optional shopper id, passed through to the session. */
    customerId?: string;
    /** Rule slug. Only needed for the REST fallback when the socket can't connect. */
    ruleSlug?: string;
    /** API origin, e.g. https://api.trybargain.co. See config.ts for defaults. */
    apiUrl?: string;
    stage?: Stage;
    /** Where the "Try Bargain" button goes: element, element id, or CSS selector. */
    target?: string | HTMLElement | null;
    /** Button label / subtitle overrides. */
    buttonText?: string;
    subtitle?: string;
    /** Log socket traffic to the console. */
    debug?: boolean;
    /** Lifecycle callback; the same events are dispatched on `window` as `bargain-widget:<type>`. */
    onEvent?: (event: BargainWidgetEvent) => void;
}

export type BargainWidgetEventType =
    | 'open'
    | 'close'
    | 'session'
    | 'deal'
    | 'ended'
    | 'checkout'
    | 'error';

export interface BargainWidgetEvent {
    type: BargainWidgetEventType;
    productId: string;
    sessionId?: string | null;
    price?: number;
    currency?: string;
    status?: string;
    url?: string;
    error?: string;
}

export interface BargainInstance {
    open: () => void;
    close: () => void;
    destroy: () => void;
}
