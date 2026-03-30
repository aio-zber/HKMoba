import {
  InspectionDecision,
  MaintenanceStatus,
  RoomStatus,
  RoomType,
  TaskStatus,
  UserRole,
} from './enums';

export interface Branch {
  id: string;
  name: string;
  code: string;
  address?: string;
  timezone: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  branchId: string;
  branch?: Branch;
  avatarUrl?: string;
  isActive: boolean;
}

export interface Room {
  id: string;
  roomNumber: string;
  floor: number;
  type: RoomType;
  status: RoomStatus;
  branchId: string;
  notes?: string;
  lastCleanedAt?: string;
  lastCleanedBy?: string;
}

export interface Task {
  id: string;
  roomId: string;
  room: Room;
  assignedTo: string;
  assignedUser?: User;
  status: TaskStatus;
  priority: number;           // FIFO position in queue
  startedAt?: string;         // ISO timestamp
  finishedAt?: string;
  durationSeconds?: number;
  notes?: string;
  branchId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Inspection {
  id: string;
  taskId: string;
  task?: Task;
  roomId: string;
  room?: Room;
  supervisorId: string;
  supervisor?: User;
  decision?: InspectionDecision;
  rejectionReason?: string;
  inspectedAt?: string;
  branchId: string;
  createdAt: string;
}

export interface MaintenanceRequest {
  id: string;
  roomId: string;
  room?: Room;
  reportedBy: string;
  reporter?: User;
  assignedTo?: string;
  assignedUser?: User;
  category: string;
  description: string;
  photoUrls: string[];
  status: MaintenanceStatus;
  branchId: string;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
  isEscalated?: boolean;
  escalationNote?: string;
  escalatedAt?: string;
  taskId?: string;         // set when filed by RA from an active task
  blockedCleaning?: boolean; // true when the defect prevented the room from being cleaned (room → OOO)
}

export interface AuthTokens {
  token: string;
  refreshToken: string;
  expiresAt: number; // unix timestamp
}

export interface DashboardStats {
  totalRooms: number;
  dirtyRooms: number;
  inProgressRooms: number;
  pendingInspectionRooms: number;
  availableRooms: number;
  avgCleaningTimeMinutes: number;
  tasksCompletedToday: number;
}
