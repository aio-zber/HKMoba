import { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios';
import { store } from '@/store';
import { logout, updateToken } from '@/store/slices/authSlice';
import { ENDPOINTS } from '../endpoints';

let isRefreshing = false;
let refreshQueue: Array<(token: string) => void> = [];

function processQueue(token: string) {
  refreshQueue.forEach(resolve => resolve(token));
  refreshQueue = [];
}

export function applyAuthInterceptor(client: AxiosInstance) {
  // Attach JWT to every request
  client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const token = store.getState().auth.token;
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`);
    }
    return config;
  });

  // Handle 401 — attempt silent token refresh
  client.interceptors.response.use(
    response => response,
    async (error: AxiosError) => {
      const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

      if (error.response?.status === 401 && !originalRequest._retry) {
        if (isRefreshing) {
          return new Promise<string>(resolve => {
            refreshQueue.push(resolve);
          }).then(token => {
            originalRequest.headers.set('Authorization', `Bearer ${token}`);
            return client(originalRequest);
          });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        const refreshToken = store.getState().auth.refreshToken;
        if (!refreshToken) {
          store.dispatch(logout());
          return Promise.reject(error);
        }

        try {
          const response = await client.post(ENDPOINTS.AUTH.REFRESH, { refresh_token: refreshToken });
          const { token, expires_at } = response.data;
          store.dispatch(updateToken({ token, expiresAt: expires_at }));
          processQueue(token);
          originalRequest.headers.set('Authorization', `Bearer ${token}`);
          return client(originalRequest);
        } catch {
          store.dispatch(logout());
          return Promise.reject(error);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );
}
