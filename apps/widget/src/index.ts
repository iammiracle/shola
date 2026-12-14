import { readScriptConfig } from './config';
import { close, destroy, init, open } from './embed';

/**
 * Entry point. Exposes `window.Bargain` for any website:
 *
 *   Bargain.init({ storeSlug, productId, variantId?, ruleSlug?, target?, apiUrl? })
 *   Bargain.open() / close() / destroy()  (show/hide kept as aliases)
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
    // aliases matching the old Shola widget's `window.Shola.bargain.show/hide`
    show: open,
    hide: close,
};
w.Bargain = Object.assign(w.Bargain || {}, BargainApi);

const onReady = (fn: () => void) => {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', fn);
    } else {
        fn();
    }
};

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
