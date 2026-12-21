export interface EnvConfig {
  readonly appName: string;
  readonly gatewayBaseUrl: string;
  readonly authBaseUrl: string;
  readonly requestTimeoutMs: number;
}

export const ENV_CONFIG: EnvConfig = Object.freeze({
  appName: import.meta.env.VITE_APP_NAME || 'ShopKart',
  gatewayBaseUrl: import.meta.env.VITE_API_GATEWAY_URL || '',
  authBaseUrl: import.meta.env.VITE_AUTH_API_URL || '',
  requestTimeoutMs: Number(import.meta.env.VITE_REQUEST_TIMEOUT_MS) || 15000,
});
