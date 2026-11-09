import { readScriptConfig } from './config';
import {
    close,
    destroy,
    getApiEndpoint,
    init,
    legacyInit,
    open,
} from './embed';
import type { LegacyInitConfig } from './models';

/**
 * Entry point. Exposes two embed APIs:
 *
 *  - `window.Bargain` (generic, any website):
 *      Bargain.init({ storeSlug, productId, variantId?, target?, apiUrl? })
 *      Bargain.open() / close() / destroy()  (show/hide kept as aliases)
 *  - `window._bargainInit(config)` (Shopify theme extension, legacy snippet;
 *    also accepts the queued `_bargainInit('init', config)` form) plus
 *    `_bargainInit.getApiEndpoint()`.
 *
 * A `<script src=".../bargain-widget.js" data-store-slug data-product-id ...>`
 * tag initialises itself without any JS.
 */

const script = document.currentScript;
const data = readScriptConfig(script);

const w = window as any;

const BargainApi = {
    init,
    open,
    close,
    destroy,
    // aliases matching Shola's `window.Shola.bargain.show/hide`
    show: open,
    hide: close,
};
w.Bargain = Object.assign(w.Bargain || {}, BargainApi);

const queued: IArguments[] | unknown[][] = (w._bargainInit && w._bargainInit.q) || [];

function bargainInit(commandOrConfig: string | LegacyInitConfig, config?: LegacyInitConfig) {
    if (typeof commandOrConfig === 'string') {
        switch (commandOrConfig) {
            case 'init':
                return legacyInit(config as LegacyInitConfig);
            case 'open':
                return open();
            case 'close':
                return close();
            default:
                console.error(`[Bargain] unknown command "${commandOrConfig}"`);
                return undefined;
        }
    }
    return legacyInit(commandOrConfig);
}
bargainInit.getApiEndpoint = getApiEndpoint;
w._bargainInit = bargainInit;

const onReady = (fn: () => void) => {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fn);
    } else {
        fn();
    }
};

// calls made through the async loader snippet before the script arrived
if (queued.length) {
    onReady(() => {
        Array.prototype.forEach.call(queued, (args: unknown[]) =>
            (bargainInit as any).apply(null, Array.prototype.slice.call(args))
        );
    });
}

// <script data-store-slug="..." data-product-id="..."> auto-init
const autoStore = data?.storeSlug;
const autoProduct = data?.productId;
if (data && autoStore && autoProduct) {
    onReady(() =>
        init({
            storeSlug: autoStore,
            productId: autoProduct,
            variantId: data.variantId,
            ruleSlug: data.ruleSlug,
            target: data.target,
            apiUrl: data.apiUrl,
            debug: data.debug === 'true',
        })
    );
}
