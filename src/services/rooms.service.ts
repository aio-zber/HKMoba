import { Config } from '@/constants/config';
import { Room } from '@/types/domain.types';
import { RoomStatus } from '@/types/enums';
import { MOCK_ROOMS } from '@/mocks/data/rooms';
import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';

// Mutable in-memory copy for mock mode
const mockRooms: Room[] = [...MOCK_ROOMS];

async function getRooms(): Promise<Room[]> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 400));
    return [...mockRooms];
  }
  const response = await apiClient.get(ENDPOINTS.ROOMS.ALL);
  return response.data.data;
}

// Called by tasks service when RA starts/finishes a task
export function updateMockRoomStatus(roomId: string, status: RoomStatus): void {
  const idx = mockRooms.findIndex(r => r.id === roomId);
  if (idx !== -1) mockRooms[idx] = { ...mockRooms[idx], status };
}

export const roomsService = { getRooms };
