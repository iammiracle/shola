import { h } from 'preact';
import { Configurations } from './models';
import Main from './layout/Main';
import { AppContext } from './AppContext';
import './style.css';

type Props = Configurations;
export const App = ({
    element,
    ruleSlug,
    storeSlug,
    productId,
    currentVariantId,
    shopId,
    rule_data,
    stage,
    ...appSettings
}: Props) => (
    <AppContext
    // @ts-ignore
        config={appSettings}
        element={element}
        ruleSlug={ruleSlug as string}
        storeSlug={storeSlug as string}
        productId={productId as string}
        currentVariantId={currentVariantId as string}
        shopId={shopId as string}
        rule_data={rule_data as any}
        stage={stage}
    >
        <Main />
    </AppContext>
);
