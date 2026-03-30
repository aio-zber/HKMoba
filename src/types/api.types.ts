// Raw DTO shapes returned by the API (before mapping to domain types)

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface LoginRequestDto {
  email: string;
  password: string;
}

export interface LoginResponseDto {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    branch_id: string;
    is_active: boolean;
  };
  token: string;
  refresh_token: string;
  expires_at: number;
}

export interface TaskDto {
  id: string;
  room_id: string;
  room: {
    id: string;
    room_number: string;
    floor: number;
    type: string;
    status: string;
    branch_id: string;
    notes?: string;
  };
  assigned_to: string;
  status: string;
  priority: number;
  started_at?: string;
  finished_at?: string;
  duration_seconds?: number;
  notes?: string;
  branch_id: string;
  created_at: string;
  updated_at: string;
}

export interface InspectionDto {
  id: string;
  task_id: string;
  room_id: string;
  room?: {
    id: string;
    room_number: string;
    floor: number;
    type: string;
    status: string;
    branch_id: string;
  };
  supervisor_id: string;
  decision?: string;
  rejection_reason?: string;
  inspected_at?: string;
  branch_id: string;
  created_at: string;
}

export interface OfflineAction {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  endpoint: string;
  method: 'POST' | 'PATCH';
  timestamp: number;
  retryCount: number;
}
