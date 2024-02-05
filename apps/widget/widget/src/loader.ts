import { Configurations } from './models';

export const DEFAULT_NAME = '_bargainInit';

/**
 * Loads widget instance.
 *
 * @param win Global window object which stores pre-loaded and post-loaded state of widget instance.
 * @param defaultConfig A configurations that are merged with user.
 * @param scriptElement The script tag that includes installation script and triggered loader.
 * @param render A method to be called once initialization done and DOM element for hosting widget is ready.
 */
export default (
    win: Window,
    defaultConfig: Configurations,
    scriptElement: Element | null,
    render: (element: HTMLElement,
        config: Configurations) => void, setRuleId: (val: string) => void, setStoreSlug: (val: string) => void, setProductId: (val: string) => void, setVariantId: (val: string) => void, setShopId: (val: string) => void, setRuleDetails: (val: any) => void, setStage: (val: "local" | "dev" | "prod") => void) => {

    // get a hold of script tag instance, which has an
    // attribute `id` with unique identifier of the widget instance
    const instanceName = DEFAULT_NAME;

    // @ts-ignore
    win[instanceName] = function (config: Configurations) {
        // Load the config
        const loadedObject = Object.assign(defaultConfig, config);

        // Set the ruleId and storeSlug
        if (loadedObject?.ruleSlug) {
            setRuleId(loadedObject.ruleSlug);
        }
        if (loadedObject?.storeSlug) {
            setStoreSlug(loadedObject.storeSlug);
        } else {
            setStoreSlug("");
        }
        if (loadedObject?.productId) {
            setProductId(loadedObject.productId);
        } else {
            setProductId("");
        }
        if (loadedObject?.currentVariantId) {
            setVariantId(loadedObject.currentVariantId);
        } else {
            setVariantId("");
        }

        if (loadedObject?.shopId) {
            setShopId(loadedObject.shopId);
        } else {
            setShopId("");
        }

        if (loadedObject?.rule_data) {
            setRuleDetails(loadedObject.rule_data);
        }

        if (loadedObject?.stage) {
            window.localStorage.setItem("stage", loadedObject.stage);
            setStage(loadedObject.stage);
        }
        else {
            window.localStorage.setItem("stage", "prod");
            setStage("prod");
        }

        // Render the widget
        const targetDiv = win.document.getElementById(`bargain-div-${loadedObject?.productId}`) as HTMLElement;
        // if (!targetDiv) {
        //     throw new Error("targetElement not found");
        // }

        const targetElement = targetDiv ?? win.document.body;
        render(targetElement, loadedObject);
    }

    // create function for returning API endpoint: https://bargain-api.onrender.com/api/v1
    // @ts-ignore
    win[instanceName].getApiEndpoint = function () {
        const stage = window.localStorage.getItem("stage");
        return stage === 'prod' ? 'https://api.trybargain.co/api/v1' : 'https://bargain-api.onrender.com/api/v1';
    }

    return;
};
