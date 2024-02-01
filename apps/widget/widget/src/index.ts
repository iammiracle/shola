import { h, render } from 'preact';
import { App } from './App';
import loader from './loader';
import { Configurations } from './models';

/**
 * Default configurations that are overridden by
 * parameters in embedded script.
 */
const defaultConfig: Configurations = {
    debug: false,
    serviceBaseUrl: 'https://help-widget-backend.glitch.me',
    minimized: false,
    disableDarkMode: false,
    text: {},
    styles: {},
    ruleSlug: "",
    stage: "prod",
    rule_data: undefined
};

let ruleSlug = "";
let storeSlug = "";
let productId = "";
let currentVariantId = "";
let shopId = "";
let rule_data:any = undefined;
let stage: "local" | "dev" | "prod" = "prod";

// main entry point - calls loader and render Preact app into supplied element
loader(
    window,
    defaultConfig,
    window.document.currentScript,
    (el, config) => render(h(App, { ...config, element: el, ruleSlug, storeSlug, productId, currentVariantId, shopId, rule_data, stage }), el),
    (val1) => ruleSlug = val1, (val2) => storeSlug = val2, (val3) => productId = val3, (val4) => currentVariantId = val4, (val5) => shopId = val5, (val6) => rule_data = val6, (val7) => stage = val7);


