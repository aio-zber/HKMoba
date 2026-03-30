import { AxiosInstance, InternalAxiosRequestConfig, AxiosError } from 'axios';
import { store } from '@/store';

// Sentinel error thrown when a mutation is intercepted offline
export class OfflineQueuedError extends Error {
  constructor() {
    super('Request queued for offline sync');
    this.name = 'OfflineQueuedError';
  }
}

export function applyOfflineInterceptor(client: AxiosInstance) {
  client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
    const isOnline = store.getState().offline?.isOnline ?? true;
    const isMutation = config.method === 'post' || config.method === 'patch' || config.method === 'put';

    if (!isOnline && isMutation) {
      // Signal to service layer that request was not sent
      const error = new AxiosError(
        'Offline — request queued',
        'OFFLINE_QUEUED',
        config,
        null,
        undefined
      );
      (error as AxiosError & { isOfflineQueued: boolean }).isOfflineQueued = true;
      return Promise.reject(error);
    }

    return config;
  });
}

export function isOfflineQueuedError(error: unknown): boolean {
  return (
    error instanceof AxiosError &&
    (error as AxiosError & { isOfflineQueued?: boolean }).isOfflineQueued === true
  );
}
