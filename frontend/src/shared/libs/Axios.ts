/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, {
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import i18n from '../../i18n/config';

const updateHeaders = (
  request: AxiosRequestConfig,
): InternalAxiosRequestConfig<any> => {
  const api_key = import.meta.env.VITE_API_KEY;
  const language = i18n.language || localStorage.getItem('i18nextLng');

  request.headers = {
    ...request.headers,
    ...(language && { 'Accept-Language': language }),
    ...(api_key && { 'x-api-key': api_key }),
  };

  return request as InternalAxiosRequestConfig<any>;
};

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  timeout: 10000,
});

http.interceptors.request.use(updateHeaders);

http.interceptors.response.use(
  (response) => {
    // Log para debugging (solo en desarrollo)
    if (import.meta.env.DEV) {
      console.log('API Response:', {
        url: response.config.url,
        status: response.status,
        data: response.data,
      });
    }
    return response;
  },
  (error) => {
    // Log de errores para debugging
    console.error('API Error:', {
      url: error?.config?.url,
      status: error?.response?.status,
      message: error?.message,
      data: error?.response?.data,
    });

    if (error?.response?.data) {
      return Promise.reject(error.response?.data);
    }
    return Promise.reject(error);
  },
);

export { http };
