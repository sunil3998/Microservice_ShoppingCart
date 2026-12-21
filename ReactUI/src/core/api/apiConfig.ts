import { ENV_CONFIG } from '../config/envConfig';

export const API_CLIENT_CONFIG = Object.freeze({
  gatewayBaseUrl: ENV_CONFIG.gatewayBaseUrl,
  authBaseUrl: ENV_CONFIG.authBaseUrl,
  timeoutMs: ENV_CONFIG.requestTimeoutMs,
  defaultHeaders: {
    'Content-Type': 'application/json',
  },
});
