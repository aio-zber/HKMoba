export const Config = {
  USE_MOCK: true,
  API_BASE_URL: 'https://api.hkmoba.internal/v1',
  API_TIMEOUT: 8000,
  REFRESH_TOKEN_ENDPOINT: '/auth/refresh',
  // Timer: alert supervisor after this many minutes
  CLEANING_OVERTIME_THRESHOLD_MINUTES: 20,
  // Offline queue: max retries before dead-lettering
  OFFLINE_MAX_RETRIES: 3,
} as const;
