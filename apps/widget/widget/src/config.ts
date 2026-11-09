/**
 * API URL resolution.
 *
 * Precedence (first one set wins):
 *   1. `apiUrl` passed to `Bargain.init()` / `_bargainInit()`
 *   2. `window.BargainConfig.apiUrl` (set before the script loads)
 *   3. `data-api-url` on the widget <script> tag
 *   4. `stage`: "prod" -> build-time default, anything else -> the dev API
 *
 * The build-time default comes from the BARGAIN_API_URL env var at build
 * time (see webpack.config.js) and falls back to https://api.trybargain.co.
 *
 * `apiUrl` is the API origin (e.g. https://api.trybargain.co). REST calls go
 * to `${apiUrl}/api/v1`, the chat socket to `${apiUrl}/socket.io`.
 */

declare const __BARGAIN_API_URL__: string;

export type Stage = 'local' | 'dev' | 'prod';

export const PROD_API_URL = 'https://api.trybargain.co';
export const DEV_API_URL = 'https://bargain-api.onrender.com';

export const DEFAULT_API_URL =
    (typeof __BARGAIN_API_URL__ === 'string' && __BARGAIN_API_URL__) ||
    PROD_API_URL;

/** Strip trailing slashes and a trailing `/api/v1` so both forms are accepted. */
export function normalizeApiUrl(url: string): string {
    return url
        .trim()
        .replace(/\/+$/, '')
        .replace(/\/api\/v1$/, '');
}

let scriptApiUrl: string | undefined;

/** Remember `data-*` config of the <script> tag (call while it executes). */
export function readScriptConfig(script: Element | null) {
    const dataset = (script as HTMLScriptElement | null)?.dataset;
    if (dataset?.apiUrl) {
        scriptApiUrl = dataset.apiUrl;
    }
    return dataset;
}

export function resolveApiUrl(apiUrl?: string, stage?: Stage): string {
    const globalConfig = (window as any).BargainConfig;
    const explicit =
        apiUrl || globalConfig?.apiUrl || scriptApiUrl || undefined;
    if (explicit) {
        return normalizeApiUrl(explicit);
    }
    return stage && stage !== 'prod' ? DEV_API_URL : DEFAULT_API_URL;
}

export const restBase = (apiUrl: string) => `${apiUrl}/api/v1`;
