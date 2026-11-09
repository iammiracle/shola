// Lets `node --test` run the widget's TypeScript sources directly (Node >= 22.18 strips types).
// The sources import siblings without an extension (webpack resolves them): try .ts / .tsx here,
// and load every .ts file as an ES module.
import { registerHooks } from 'node:module';

const asModule = (result) =>
    result.url.endsWith('.ts') ? { ...result, format: 'module-typescript' } : result;

registerHooks({
    resolve(specifier, context, nextResolve) {
        try {
            return asModule(nextResolve(specifier, context));
        } catch (error) {
            if (!specifier.startsWith('.')) throw error;
            for (const ext of ['.ts', '.tsx']) {
                try {
                    return asModule(nextResolve(specifier + ext, context));
                } catch {
                    // try the next extension
                }
            }
            throw error;
        }
    },
});
