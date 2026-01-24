/* eslint-disable @typescript-eslint/no-explicit-any */
import axios, {
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';

const updateHeaders = (
  request: AxiosRequestConfig,
): InternalAxiosRequestConfig<any> => {
  const api_key = import.meta.env.VITE_API_KEY;
  const language = localStorage.getItem('language');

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
  (response) => response,
  (error) => {
    if (error?.response?.data) {
      return Promise.reject(error.response?.data);
    }
    return Promise.reject(error);
  },
);

export { http };
