import { h, createContext, ComponentChildren } from 'preact';
import { AppConfigurations, WidgetApi, Globals } from './models';
import { useRef, useState } from 'preact/hooks';
import { ApiClient } from './services/apiClient';

export const ConfigContext = createContext<AppConfigurations>(
    {} as AppConfigurations
);
export const ServiceContext = createContext<WidgetApi | undefined>(undefined);
export const GlobalsContext = createContext<Globals>({
    widgetOpen: false,
    setWidgetOpen: (o) => undefined,
    showShow: false,
    setShowShow: (o) => undefined,
    ruleSlug: undefined,
    setRuleSlug: (o) => undefined,
    productId: undefined,
    shopId: undefined,
    rule_data: undefined,
    currentVariantId: undefined,
    isMinimized: false,
    setIsMinimized: (o) => undefined,
    userData: null,
    setUserData: (o) => undefined,
    storeSlug: undefined,
    setStoreSlug: (o) => undefined,
});

interface Props {
    children: ComponentChildren;
    config: AppConfigurations;
    element?: HTMLElement;
    ruleSlug: string;
    storeSlug: string;
    productId: string;
    rule_data: {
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
        store: {
            slug: string;
        };
        slug: string;
    };
    currentVariantId: string;
    shopId: string;
}
export const AppContext = ({
    children,
    config,
    element,
    ruleSlug,
    storeSlug,
    productId,
    currentVariantId,
    shopId,
    rule_data,
}: Props) => {
    const services = useRef(
        new ApiClient({
            baseUrl: config.serviceBaseUrl,
            debug: config.debug,
            ruleSlug,
            storeSlug,
            productId,
            shopId,
            currentVariantId,
            rule_data,
            stage: config.stage,
        })
    );

    const [widgetOpen, setWidgetOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [showShow, setShowShow] = useState(false);
    const [userData, setUserData] = useState(null);

    const [storeSlugState, setStoreSlugState] = useState(storeSlug);
    const [ruleSlugState, setRuleSlugState] = useState(ruleSlug);

    console.log('Bargain - Rule slug', ruleSlugState);
    console.log('Bargain - Store slug', storeSlugState);

    return (
        <ConfigContext.Provider value={config}>
            <ServiceContext.Provider value={services.current}>
                <GlobalsContext.Provider
                    value={{
                        widgetOpen,
                        setWidgetOpen,
                        showShow,
                        setShowShow,
                        ruleSlug: ruleSlugState,
                        isMinimized,
                        setIsMinimized,
                        userData,
                        setUserData,
                        storeSlug: storeSlugState,
                        productId,
                        currentVariantId,
                        shopId,
                        setRuleSlug: setRuleSlugState,
                        setStoreSlug: setStoreSlugState,
                        rule_data,
                    }}
                >
                    {children}
                </GlobalsContext.Provider>
            </ServiceContext.Provider>
        </ConfigContext.Provider>
    );
};
