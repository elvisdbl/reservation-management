import axios, {
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import i18n from '../../i18n/config';
import { logger } from '../utils/logger';
import type { ApiError } from '../utils/apiResponse';

function buildHeaders(): Record<string, string> {
  const apiKey = import.meta.env.VITE_API_KEY as string | undefined;
  const language = i18n.language || localStorage.getItem('i18nextLng');
  return {
    ...(language && { 'Accept-Language': language }),
    ...(apiKey && { 'x-api-key': apiKey }),
  };
}

function updateHeaders(
  config: AxiosRequestConfig,
): InternalAxiosRequestConfig {
  const existing = (config.headers || {}) as Record<string, string>;
  const headers = { ...existing, ...buildHeaders() };
  return { ...config, headers } as InternalAxiosRequestConfig;
}

const http = axios.create({
  baseURL: (import.meta.env.VITE_API_URL as string) || 'http://localhost:3000',
  timeout: 10000,
});

http.interceptors.request.use(updateHeaders);

http.interceptors.response.use(
  (response) => {
    logger.log('API Response:', {
      url: response.config.url,
      status: response.status,
    });
    return response;
  },
  (error) => {
    const url = error?.config?.url;
    const status = error?.response?.status;
    const body = error?.response?.data;

    logger.error('API Error:', { url, status, message: error?.message, data: body });

    const normalized: ApiError = {
      message:
        (typeof body?.message === 'string' && body.message) ||
        error?.message ||
        'Request failed',
      statusCode: status ?? 0,
      path: body?.path,
      timestamp: body?.timestamp,
    };
    return Promise.reject(normalized);
  },
);

export { http };
