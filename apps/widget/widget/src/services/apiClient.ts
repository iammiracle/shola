import axios, { AxiosError, AxiosInstance } from 'axios';
import { WidgetApi } from '../models';

interface ApiClientOptions {
    baseUrl: string;
    /**
     * An optional factory, that should supply bearer token which will
     * be attached to authorization header when making requests.
     */
    authTokenFactory?: () => Promise<string | undefined>;
    /**
     * Write more logs into console.
     */
    debug?: boolean;
    ruleSlug: string;
    storeSlug: string;
    productId: string;
    currentVariantId: string;
    shopId: string;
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
    };
    stage: 'local' | 'dev' | 'prod';
}

interface ApiRequest<TRequest = any> {
    readonly url: string;
    readonly method?: 'GET' | 'DELETE' | 'POST' | 'PUT' | 'PATCH';
    readonly requestData?: TRequest;
    readonly token?: string;
}

export class ApiClient implements WidgetApi {
    private readonly client: AxiosInstance;
    private readonly ruleSlug: string;
    private readonly storeSlug: string;
    private readonly currentVariantId: string;
    private readonly shopId: string;

    constructor(options: ApiClientOptions) {
        console.log('options', options);
        this.client = axios.create({
            baseURL:
                options.stage === 'prod'
                    ? 'https://bargain-api.onrender.com/api/v1'
                    : 'https://bargain-api.onrender.com/api/v1',
        });

        this.client.interceptors.response.use(
            undefined,
            (error: AxiosError) => {
                return Promise.reject(error);
            }
        );
        if (options.debug) {
            this.useDebugLogs();
        }

        if (options.ruleSlug) {
            this.ruleSlug = options.ruleSlug;
        }
        if (options.storeSlug) {
            this.storeSlug = options.storeSlug;
        }
        if (options.storeSlug) {
            this.currentVariantId = options.currentVariantId;
        }
        if (options.storeSlug) {
            this.shopId = options.shopId;
        }

        if (options.authTokenFactory) {
            this.useAuth(options.authTokenFactory, options.debug);
        }
    }

    public getActiveSession = async () => {
        const sessionId = localStorage.getItem('bargain-session-id');
        if (!sessionId) {
            console.log('no session id');
            throw new Error('no session id');
        }
        const data: any = await this.callApi<void>({
            url: `/bargain/${this.storeSlug}/session/${sessionId}/`,
            method: 'GET',
        });
        return data?.data;
    };

    public getRuleDetails = async () => {
        // /api/v1/bargain/{store_slug}/rule/{rule_slug}/
        const data: any = await this.callApi<void>({
            url: `/bargain/${this.storeSlug}/rule/${this.ruleSlug}/`,
            method: 'GET',
        });
        console.log('data', data);
        return data?.data;
    };

    public getShopRules = async (shopId: string, productId: string) => {
        console.log(this)
        const data: any = await this.callApi<void>({
            url: `/store/shopify/rules?shopify_id=${shopId}&product_id=${productId}`,
            method: 'GET',
        });
        console.log('data', data);
        return data?.data;
    };

    public createNewSession = async (ruleSlug: string, storeSlug: string) => {
        const data: any = await this.callApi<void>({
            url: `/bargain/${storeSlug}/session/create/`,
            method: 'POST',
            requestData: {
                rule_slug: ruleSlug,
            },
        });
        localStorage.setItem('bargain-session-id', data?.data?.slug);
        return data?.data;
    };

    public sendNewMessage = async (body: {
        chats: { sender: string; message: string }[];
    }) => {
        const sessionId = localStorage.getItem('bargain-session-id');
        if (!sessionId) {
            console.log('no session id');
            throw new Error('no session id');
        }
        const data: any = await this.callApi<void>({
            url: `/bargain/${this.storeSlug}/session/${sessionId}/update/`,
            method: 'PATCH',
            requestData: body,
        });
        return data?.data?.chats;
    };

    initiateShopifyCheckout = async (variant_id: string) => {
        // endpoint: /bargain/{store_slug}/session/{sesssion_slug}/checkout/
        const sessionId = localStorage.getItem('bargain-session-id');
        if (!sessionId) {
            console.log('no session id');
            throw new Error('no session id');
        }
        const data: any = await this.callApi<void>({
            url: `/bargain/${this.storeSlug}/session/${sessionId}/checkout/`,
            method: 'POST',
            requestData: {
                // variant_id: "44527664365791"
                variant_id
            }
        });
        console.log('data', data?.data);
        return data?.data?.web_url;
    };

    saveTruceValue = async (truceValue: number) => {
        // endpoint: /bargain/{store_slug}/session/{session_slug}/update/
        const sessionId = localStorage.getItem('bargain-session-id');
        if (!sessionId) {
            console.log('no session id');
            throw new Error('no session id');
        }
        const data: any = await this.callApi<void>({
            url: `/bargain/${this.storeSlug}/session/${sessionId}/update/`,
            method: 'PATCH',
            requestData: {
                truce: truceValue,
            },
        });
        console.log('data', data);
        return data?.data;
    }

    /**
     * Helper with saint defaults to perform an HTTP call.
     * @param request A request to perform.
     */
    private callApi<TResponse = any, TRequest = any>(
        request: ApiRequest<TRequest>
    ): Promise<TResponse> {
        return new Promise((resolve, reject) => {
            this.client
                .request<TResponse>({
                    url: request.url,
                    method: request.method ?? 'GET',
                    data: request.requestData,
                    headers: {
                        'Content-Type': 'application/json',
                        authorization: request?.token
                            ? `Bearer ${request?.token}`
                            : undefined,
                        'Access-Control-Allow-Origin': '*',
                    },
                })
                .then((response) =>
                    response?.status &&
                        response.status >= 200 &&
                        response.status < 400
                        ? resolve(response?.data)
                        : reject(response?.data)
                )
                .catch((error: AxiosError) =>
                    reject(error.response ?? error.message)
                );
        });
    }

    private useDebugLogs() {
        this.client.interceptors.request.use((config) => {
            return config;
        });

        this.client.interceptors.response.use(
            (response) => {
                return response;
            },
            (error: AxiosError) => {
                console.info(
                    'There was an error calling API',
                    error.request?.url,
                    error.response?.status,
                    error.message
                );
                return Promise.reject(error);
            }
        );
    }

    private useAuth(
        tokenFactory: () => Promise<string | undefined>,
        debug?: boolean
    ) {
        this.client.interceptors.request.use(async (config) => {
            const token = await tokenFactory();
            if (token) {
                config.headers.Authorization = `Bearer ${token}`;
            } else if (debug) {
                console.log(
                    'No token returned by factory, skipping Authorization header'
                );
            }

            return config;
        });
    }
}
