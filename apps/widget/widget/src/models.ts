import type { Stage } from './config';

/** Rule payload the Shopify theme extension passes to `_bargainInit` (from `/store/shopify/rules`). */
export interface RuleData {
    name: string;
    objective: string;
    scope: string;
    threshold: number;
    items: {
        product_id: string;
        variant_id: string;
        name: string;
        price: number;
        url: string;
        handle: string;
    }[];
    id: number;
    store: { slug: string; name?: string; store_id?: string };
    slug: string;
}

/** Options for `window.Bargain.init()` (generic embed, any website). */
export interface BargainInitOptions {
    /** Bargain store slug (from the merchant dashboard). */
    storeSlug: string;
    /** Product being negotiated (the id the store's rule lists). */
    productId: string | number;
    /** Variant to negotiate / check out. */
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

/** Legacy `_bargainInit(config)` shape (Shopify theme extension, dev page, merchant snippet). */
export interface LegacyInitConfig {
    productId?: string | number;
    currentVariantId?: string | number;
    shopId?: string | number;
    storeSlug?: string;
    ruleSlug?: string;
    rule_id?: string;
    store_id?: string;
    button_element?: string;
    rule_data?: RuleData;
    stage?: Stage;
    apiUrl?: string;
    debug?: boolean;
    element?: HTMLElement;
    customerId?: string;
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
