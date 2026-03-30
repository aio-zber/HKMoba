import { Config } from '@/constants/config';
import { Inspection } from '@/types/domain.types';
import { InspectionDecision, RoomStatus } from '@/types/enums';
import { MOCK_INSPECTIONS, MOCK_COMPLETED_INSPECTIONS } from '@/mocks/data/inspections';
import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import { updateMockRoomStatus } from '@/services/rooms.service';

let mockQueue = [...MOCK_INSPECTIONS];
let mockCompleted = [...MOCK_COMPLETED_INSPECTIONS];

// Called by tasksService when an RA finishes a task — adds to supervisor's queue
export function addPendingInspection(inspection: Inspection): void {
  mockQueue = [inspection, ...mockQueue];
}

async function getPendingQueue(): Promise<Inspection[]> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 400));
    return [...mockQueue];
  }
  const response = await apiClient.get(ENDPOINTS.INSPECTION.QUEUE);
  return response.data.data;
}

async function getCompletedInspections(): Promise<Inspection[]> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 400));
    return [...mockCompleted].sort(
      (a, b) => new Date(b.inspectedAt ?? b.createdAt).getTime() - new Date(a.inspectedAt ?? a.createdAt).getTime()
    );
  }
  const response = await apiClient.get(ENDPOINTS.INSPECTION.HISTORY ?? '/inspections/history');
  return response.data.data;
}

async function approveRoom(inspectionId: string): Promise<void> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 500));
    const inspection = mockQueue.find(i => i.id === inspectionId);
    if (inspection) {
      mockCompleted = [
        { ...inspection, decision: InspectionDecision.Approved, inspectedAt: new Date().toISOString() },
        ...mockCompleted,
      ];
      updateMockRoomStatus(inspection.roomId, RoomStatus.VacantReady);
    }
    mockQueue = mockQueue.filter(i => i.id !== inspectionId);
    return;
  }
  await apiClient.post(ENDPOINTS.INSPECTION.APPROVE(inspectionId));
}

async function rejectRoom(inspectionId: string, reason: string): Promise<void> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 500));
    const inspection = mockQueue.find(i => i.id === inspectionId);
    if (inspection) {
      mockCompleted = [
        { ...inspection, decision: InspectionDecision.Rejected, rejectionReason: reason, inspectedAt: new Date().toISOString() },
        ...mockCompleted,
      ];
      updateMockRoomStatus(inspection.roomId, RoomStatus.VacantDirty);
    }
    mockQueue = mockQueue.filter(i => i.id !== inspectionId);
    return;
  }
  await apiClient.post(ENDPOINTS.INSPECTION.REJECT(inspectionId), { reason });
}

export const inspectionService = { getPendingQueue, getCompletedInspections, approveRoom, rejectRoom };
