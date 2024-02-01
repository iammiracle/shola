interface InfraConfigurations {
    element?: HTMLElement;
}

/**
 * A model representing all possible configurations
 * that can be done from embedded script. Those settings
 * are passed around in application via Context.
 */
export interface AppConfigurations {
    debug: boolean;
    stage: "local" | "dev" | "prod";
    serviceBaseUrl: string;
    minimized: boolean;
    disableDarkMode: boolean;
    text: {
        minimizedTitle?: string;
        formTitle?: string;
        formSubTitle?: string;
        thankYouTitle?: string;
        thankYouBody?: string;
        faqTitle?: string;
    };
    styles: {
        classNameContainer?: string;
    };
    ruleSlug?: string;
    storeSlug?: string;
    productId?: string;
    currentVariantId?: string;
    shopId?: string;
    rule_data?: {
        name: string,
        objective: string,
        scope: string,
        threshold: number,
        items: {
            product_id: string,
            variant_id: string,
            name: string,
            price: number,
            url: string,
            handle: string,
        }[],
        id: number,
        store: {
            slug: string;
        }
        slug: string,
    }
}

export type Configurations = InfraConfigurations & AppConfigurations;

export interface WidgetApi {
    getActiveSession: () => Promise<any>;
    createNewSession: (ruleSlug: string, storeSlug: string, productId:string, variantId:string) => Promise<any>;
    sendNewMessage: (body: {
        chats: { sender: string; message: string }[];
    }) => Promise<any>;
    initiateShopifyCheckout: (variant_id: string, sessionId: string, storeSlug: string) => Promise<any>;
    saveTruceValue: (value: number) => Promise<any>;
    getRuleDetails: () => Promise<any>;
    getShopRules: (shopId: string, productId: string) => Promise<any>;
}

export interface Globals {
    widgetOpen: boolean;
    setWidgetOpen: (open: boolean) => void;
    showShow: boolean;
    setShowShow: (show: boolean) => void;
    ruleSlug: string | undefined;
    setRuleSlug: (ruleSlug: string) => void;
    productId: string | undefined;
    rule_data: {
        name: string,
        objective: string,
        scope: string,
        threshold: number,
        items: {
            product_id: string,
            variant_id: string,
            name: string,
            price: number,
            url: string,
            handle: string,
        }[],
        id: number,
        store: {
            slug: string;
        }
        slug: string,
    } | undefined;
    shopId: string | undefined;
    stage: "local" | "dev" | "prod";
    currentVariantId: string | undefined;
    isMinimized: boolean;
    setIsMinimized: (minimized: boolean) => void;
    userData: {
        name: string;
        email: string;
        token: string;
    } | null;
    setUserData: (userData: any) => void;
    storeSlug: string | undefined;
    setStoreSlug: (storeSlug: string) => void;
}
