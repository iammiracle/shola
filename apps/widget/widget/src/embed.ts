import { h, render, createRef } from 'preact';
import BargainButton from './layout/BargainButton';
import ChatPanel from './layout/chat/ChatPanel';
import { ChatController } from './chat/controller';
import { resolveApiUrl, restBase, Stage } from './config';
import type {
    BargainInitOptions,
    BargainInstance,
    BargainWidgetEvent,
    LegacyInitConfig,
} from './models';
import './style.css';

/** CSS isolation: every widget root carries this class (see postcss.config.cjs). */
const ROOT_CLASS = 'my-widget';

const instances = new Map<string, Widget>();
let lastKey: string | null = null;
let uid = 0;

function findTarget(target: string | HTMLElement | null | undefined): HTMLElement | null {
    if (!target) return null;
    if (typeof target !== 'string') return target;
    const byId = document.getElementById(target.replace(/^#/, ''));
    if (byId) return byId;
    try {
        return document.querySelector<HTMLElement>(target);
    } catch (e) {
        return null; // invalid selector
    }
}

class Widget implements BargainInstance {
    readonly key: string;
    private readonly opts: BargainInitOptions;
    private readonly productId: string;
    private readonly controller: ChatController;
    private readonly panelId = `bargain-chat-${++uid}`;
    private readonly buttonRef = createRef<HTMLButtonElement>();
    private buttonHost: HTMLElement | null = null;
    private panelHost: HTMLElement | null = null;
    private isOpen = false;
    private returnFocus: HTMLElement | null = null;

    constructor(opts: BargainInitOptions, buttonParent: HTMLElement | null) {
        this.opts = opts;
        this.productId = String(opts.productId);
        this.key = `${opts.storeSlug}:${this.productId}`;
        this.controller = new ChatController({
            apiUrl: resolveApiUrl(opts.apiUrl, opts.stage),
            storeSlug: opts.storeSlug,
            productId: this.productId,
            variantId: opts.variantId !== undefined && opts.variantId !== null ? String(opts.variantId) : undefined,
            customerId: opts.customerId,
            ruleSlug: opts.ruleSlug,
            debug: opts.debug,
            emit: (event) => this.emit(event),
        });
        if (buttonParent) {
            this.buttonHost = document.createElement('div');
            this.buttonHost.className = ROOT_CLASS;
            this.buttonHost.style.width = '100%';
            buttonParent.appendChild(this.buttonHost);
            this.renderButton();
        }
    }

    private emit(event: Omit<BargainWidgetEvent, 'productId'>) {
        const detail: BargainWidgetEvent = { ...event, productId: this.productId };
        try {
            this.opts.onEvent?.(detail);
        } catch (e) {
            console.error('[Bargain] onEvent handler failed', e);
        }
        try {
            window.dispatchEvent(new CustomEvent(`bargain-widget:${event.type}`, { detail }));
        } catch (e) {
            // very old browsers without CustomEvent constructor
        }
    }

    private renderButton() {
        if (!this.buttonHost) return;
        render(
            h(BargainButton, {
                onClick: () => this.open(),
                expanded: this.isOpen,
                controlsId: this.panelId,
                text: this.opts.buttonText,
                subtitle: this.opts.subtitle,
                buttonRef: this.buttonRef,
            }),
            this.buttonHost
        );
    }

    private renderPanel() {
        if (!this.panelHost) {
            this.panelHost = document.createElement('div');
            this.panelHost.className = ROOT_CLASS;
            document.body.appendChild(this.panelHost);
        }
        render(
            h(ChatPanel, {
                id: this.panelId,
                open: this.isOpen,
                controller: this.controller,
                onClose: () => this.close(),
            }),
            this.panelHost
        );
    }

    open = () => {
        if (this.isOpen) return;
        const active = document.activeElement;
        this.returnFocus = active instanceof HTMLElement ? active : null;
        this.isOpen = true;
        this.renderPanel();
        this.renderButton();
        this.controller.open();
        this.emit({ type: 'open', sessionId: this.controller.state.sessionId });
    };

    close = () => {
        if (!this.isOpen) return;
        this.isOpen = false;
        this.renderPanel();
        this.renderButton();
        this.controller.close();
        (this.buttonRef.current ?? this.returnFocus)?.focus?.();
        this.emit({ type: 'close', sessionId: this.controller.state.sessionId });
    };

    destroy = () => {
        this.controller.destroy();
        [this.buttonHost, this.panelHost].forEach((host) => {
            if (host) {
                render(null, host);
                host.remove();
            }
        });
        this.buttonHost = this.panelHost = null;
        if (instances.get(this.key) === this) instances.delete(this.key);
    };
}

function mount(opts: BargainInitOptions, buttonParent: HTMLElement | null): BargainInstance {
    const key = `${opts.storeSlug}:${opts.productId}`;
    // re-initialising the same product replaces the previous widget
    instances.get(key)?.destroy();
    const widget = new Widget(opts, buttonParent);
    instances.set(key, widget);
    lastKey = key;
    return widget;
}

/**
 * Generic embed for any website:
 *   Bargain.init({ storeSlug, productId, variantId?, apiUrl?, target? })
 * `target` (element / id / selector) receives the "Try Bargain" button;
 * without it we look for #bargain-widget-<productId> or #bargain-widget.
 * `target: null` renders no button (open the chat with Bargain.open()).
 */
export function init(opts: BargainInitOptions): BargainInstance | undefined {
    if (!opts || !opts.storeSlug || opts.productId === undefined || opts.productId === null || opts.productId === '') {
        console.error('[Bargain] init needs at least { storeSlug, productId }.');
        return undefined;
    }
    let parent: HTMLElement | null = null;
    if (opts.target !== null) {
        parent =
            findTarget(opts.target) ??
            (opts.target === undefined
                ? findTarget(`bargain-widget-${opts.productId}`) ?? findTarget('bargain-widget')
                : null);
        if (!parent) {
            console.error(
                `[Bargain] Button target ${String(opts.target ?? '#bargain-widget')} not found; ` +
                    'add <div id="bargain-widget"></div> or pass `target`. The chat can still be opened with Bargain.open().'
            );
        }
    }
    return mount(opts, parent);
}

function pick(productId?: string | number) {
    if (productId !== undefined) {
        for (const w of instances.values()) {
            if (w.key.endsWith(`:${productId}`)) return w;
        }
        return undefined;
    }
    return lastKey ? instances.get(lastKey) : undefined;
}

export const open = (productId?: string | number) => pick(productId)?.open();
export const close = (productId?: string | number) => pick(productId)?.close();
export const destroy = (productId?: string | number) => pick(productId)?.destroy();

/**
 * Legacy entry point used by the Shopify theme extension (and the old embed
 * snippet): `_bargainInit({ productId, currentVariantId, shopId, rule_data, ... })`.
 * The store and rule come from `rule_data`; the button goes into
 * #bargain-div-<productId> (created by the theme extension), else `element`,
 * else the end of <body> (as before).
 */
export function legacyInit(config: LegacyInitConfig): BargainInstance | undefined {
    const storeSlug = config?.storeSlug || config?.rule_data?.store?.slug;
    const productId = config?.productId;
    if (!storeSlug || productId === undefined || productId === null || productId === '') {
        console.error(
            '[Bargain] _bargainInit needs productId and storeSlug (or rule_data.store.slug).',
            config
        );
        return undefined;
    }
    const parent =
        findTarget(`bargain-div-${productId}`) ??
        config.element ??
        document.body;
    return mount(
        {
            storeSlug,
            productId,
            variantId: config.currentVariantId,
            customerId: config.customerId,
            ruleSlug: config.ruleSlug || config.rule_data?.slug || config.rule_id,
            apiUrl: config.apiUrl,
            stage: config.stage ?? 'prod',
            debug: config.debug,
        },
        parent
    );
}

/** `_bargainInit.getApiEndpoint()`: REST base, used by the theme extension's bargain.js. */
export const getApiEndpoint = (stage: Stage = 'prod') =>
    restBase(resolveApiUrl(undefined, stage));
