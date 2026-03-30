import { useSelector } from 'react-redux';
import { RootState } from '@/store/rootReducer';
import { RoomStatus } from '@/types/enums';
import { Room } from '@/types/domain.types';

export function useRoomsByStatus() {
  const rooms = useSelector((state: RootState) => state.rooms.rooms);

  return {
    vacantDirty:    rooms.filter(r => r.status === RoomStatus.VacantDirty),
    cleaning:       rooms.filter(r => r.status === RoomStatus.Cleaning),
    vacantClean:    rooms.filter(r => r.status === RoomStatus.VacantClean),
    vacantReady:    rooms.filter(r => r.status === RoomStatus.VacantReady),
    occupiedDirty:  rooms.filter(r => r.status === RoomStatus.OccupiedDirty),
    occupiedClean:  rooms.filter(r => r.status === RoomStatus.OccupiedClean),
    outOfOrder:     rooms.filter(r => r.status === RoomStatus.OutOfOrder),
    doNotDisturb:   rooms.filter(r => r.status === RoomStatus.DoNotDisturb),
    all: rooms,
  };
}

export function useRoomStatus(room: Room | null) {
  if (!room) return null;
  return room.status;
}
