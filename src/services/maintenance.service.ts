import { Config } from '@/constants/config';
import { MaintenanceRequest } from '@/types/domain.types';
import { MaintenanceStatus, RoomStatus } from '@/types/enums';
import { MOCK_BRANCH, MOCK_USERS } from '@/mocks/data/users';
import { MOCK_ROOMS } from '@/mocks/data/rooms';
import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import { updateMockRoomStatus } from '@/services/rooms.service';

const maintUser = MOCK_USERS[2];

let mockRequests: MaintenanceRequest[] = [
  {
    id: 'maint-001',
    roomId: 'room-302',
    room: MOCK_ROOMS[9],
    reportedBy: MOCK_USERS[0].id,
    reporter: MOCK_USERS[0],
    assignedTo: maintUser.id,
    assignedUser: maintUser,
    category: 'Plumbing',
    description: 'Leaking faucet in bathroom, dripping constantly',
    photoUrls: [],
    status: MaintenanceStatus.Received,
    branchId: MOCK_BRANCH.id,
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'maint-002',
    roomId: 'room-103',
    room: MOCK_ROOMS[2],
    reportedBy: MOCK_USERS[0].id,
    reporter: MOCK_USERS[0],
    assignedTo: maintUser.id,
    assignedUser: maintUser,
    category: 'Electrical',
    description: 'Air conditioning unit not responding to thermostat',
    photoUrls: [],
    status: MaintenanceStatus.InProgress,
    branchId: MOCK_BRANCH.id,
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
];

// Maintenance staff: see only requests assigned to them
async function getMyRequests(): Promise<MaintenanceRequest[]> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 400));
    return [...mockRequests];
  }
  const response = await apiClient.get(ENDPOINTS.MAINTENANCE.MY_REQUESTS);
  return response.data.data;
}

// Supervisor: see all requests across the branch
async function getAllRequests(): Promise<MaintenanceRequest[]> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 400));
    return [...mockRequests].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }
  const response = await apiClient.get(ENDPOINTS.MAINTENANCE.ALL_REQUESTS);
  return response.data.data;
}

// RA / Supervisor: submit a new maintenance request
async function createRequest(payload: {
  roomId: string;
  category: string;
  description: string;
  reportedBy: string;
  taskId?: string;
  blockedCleaning?: boolean;
}): Promise<MaintenanceRequest> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 400));
    const room = MOCK_ROOMS.find(r => r.id === payload.roomId);
    const reporter = MOCK_USERS.find(u => u.id === payload.reportedBy) ?? MOCK_USERS[0];
    const now = new Date().toISOString();
    const newRequest: MaintenanceRequest = {
      id: `maint-${Date.now()}`,
      roomId: payload.roomId,
      room,
      reportedBy: payload.reportedBy,
      reporter,
      assignedTo: maintUser.id,
      assignedUser: maintUser,
      category: payload.category,
      description: payload.description,
      photoUrls: [],
      status: MaintenanceStatus.Received,
      branchId: MOCK_BRANCH.id,
      createdAt: now,
      updatedAt: now,
      taskId: payload.taskId,
      blockedCleaning: payload.blockedCleaning,
    };
    mockRequests = [newRequest, ...mockRequests];
    return newRequest;
  }
  const response = await apiClient.post(ENDPOINTS.MAINTENANCE.CREATE, payload);
  return response.data.data;
}

async function updateStatus(id: string, status: MaintenanceStatus): Promise<MaintenanceRequest> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 400));
    const request = mockRequests.find(r => r.id === id);
    if (!request) throw new Error('Request not found');
    const updated: MaintenanceRequest = {
      ...request,
      status,
      updatedAt: new Date().toISOString(),
      resolvedAt: status === MaintenanceStatus.Resolved ? new Date().toISOString() : request.resolvedAt,
    };
    mockRequests = mockRequests.map(r => r.id === id ? updated : r);

    // When resolved: if this defect blocked cleaning (room was OOO), return room to VacantDirty
    // so the supervisor can re-assign it for cleaning.
    if (status === MaintenanceStatus.Resolved && request.blockedCleaning) {
      updateMockRoomStatus(request.roomId, RoomStatus.VacantDirty);
    }

    return updated;
  }
  const response = await apiClient.patch(ENDPOINTS.MAINTENANCE.UPDATE_STATUS(id), { status });
  return response.data.data;
}

async function escalateRequest(id: string, note: string): Promise<MaintenanceRequest> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 400));
    const request = mockRequests.find(r => r.id === id);
    if (!request) throw new Error('Request not found');
    const updated: MaintenanceRequest = {
      ...request,
      isEscalated: true,
      escalationNote: note,
      escalatedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockRequests = mockRequests.map(r => r.id === id ? updated : r);
    return updated;
  }
  const response = await apiClient.patch(ENDPOINTS.MAINTENANCE.ESCALATE(id), { note });
  return response.data.data;
}

export const maintenanceService = { getMyRequests, getAllRequests, createRequest, updateStatus, escalateRequest };
