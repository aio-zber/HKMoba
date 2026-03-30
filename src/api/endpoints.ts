export const ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
  },
  TASKS: {
    MY_QUEUE: '/tasks/my-queue',
    COMPLETED: '/tasks/completed',
    START: (id: string) => `/tasks/${id}/start`,
    FINISH: (id: string) => `/tasks/${id}/finish`,
    ABANDON: (id: string) => `/tasks/${id}/abandon`,
  },
  ROOMS: {
    ALL: '/rooms',
    DETAIL: (id: string) => `/rooms/${id}`,
  },
  INSPECTION: {
    QUEUE: '/inspections/queue',
    APPROVE: (id: string) => `/inspections/${id}/approve`,
    REJECT: (id: string) => `/inspections/${id}/reject`,
  },
  MAINTENANCE: {
    MY_REQUESTS: '/maintenance/my-requests',
    ALL_REQUESTS: '/maintenance/all',
    CREATE: '/maintenance',
    UPDATE_STATUS: (id: string) => `/maintenance/${id}/status`,
    ESCALATE: (id: string) => `/maintenance/${id}/escalate`,
  },
  NOTIFICATIONS: {
    REGISTER_TOKEN: '/notifications/register-token',
  },
} as const;
