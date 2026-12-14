/**
 * API URL resolution.
 *
 * Precedence (first one set wins):
 *   1. `apiUrl` passed to `Bargain.init()`
 *   2. `window.BargainConfig.apiUrl` (set before the script loads)
 *   3. `data-api-url` on the widget <script> tag
 *   4. the build-time `BARGAIN_API_URL` env var (see webpack.config.js)
 *
 * No host is baked in: without one of these the widget has no API to talk to.
 *
 * `apiUrl` is the API origin (e.g. https://api.example.com). REST calls go
 * to `${apiUrl}/api/v1`, the chat socket to `${apiUrl}/socket.io`.
 */

declare const __BARGAIN_API_URL__: string;

export const DEFAULT_API_URL =
    typeof __BARGAIN_API_URL__ === 'string' ? __BARGAIN_API_URL__ : '';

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

export function resolveApiUrl(apiUrl?: string): string {
    const globalConfig = (window as any).BargainConfig;
    const explicit =
        apiUrl || globalConfig?.apiUrl || scriptApiUrl || DEFAULT_API_URL || '';
    return explicit ? normalizeApiUrl(explicit) : '';
}

export const restBase = (apiUrl: string) => `${apiUrl}/api/v1`;
