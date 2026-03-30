import { Room } from '@/types/domain.types';
import { RoomStatus, RoomType } from '@/types/enums';
import { MOCK_BRANCH } from './users';

export const MOCK_ROOMS: Room[] = [
  // Floor 1
  { id: 'room-101', roomNumber: '101', floor: 1, type: RoomType.CheckOut,    status: RoomStatus.VacantDirty,    branchId: MOCK_BRANCH.id },
  { id: 'room-102', roomNumber: '102', floor: 1, type: RoomType.ReadyClean,  status: RoomStatus.VacantDirty,    branchId: MOCK_BRANCH.id },
  { id: 'room-103', roomNumber: '103', floor: 1, type: RoomType.GeneralClean,status: RoomStatus.VacantReady,    branchId: MOCK_BRANCH.id },
  { id: 'room-104', roomNumber: '104', floor: 1, type: RoomType.CheckOut,    status: RoomStatus.Cleaning,       branchId: MOCK_BRANCH.id },
  { id: 'room-105', roomNumber: '105', floor: 1, type: RoomType.CheckOut,    status: RoomStatus.VacantDirty,    branchId: MOCK_BRANCH.id },
  { id: 'room-106', roomNumber: '106', floor: 1, type: RoomType.ReadyClean,  status: RoomStatus.VacantDirty,    branchId: MOCK_BRANCH.id },
  { id: 'room-107', roomNumber: '107', floor: 1, type: RoomType.GeneralClean,status: RoomStatus.VacantReady,    branchId: MOCK_BRANCH.id },
  { id: 'room-108', roomNumber: '108', floor: 1, type: RoomType.CheckOut,    status: RoomStatus.Cleaning,       branchId: MOCK_BRANCH.id },

  // Floor 2
  { id: 'room-201', roomNumber: '201', floor: 2, type: RoomType.CheckOut,    status: RoomStatus.VacantClean,    branchId: MOCK_BRANCH.id },
  { id: 'room-202', roomNumber: '202', floor: 2, type: RoomType.ReadyClean,  status: RoomStatus.VacantClean,    branchId: MOCK_BRANCH.id },
  { id: 'room-203', roomNumber: '203', floor: 2, type: RoomType.GeneralClean,status: RoomStatus.OccupiedDirty,  branchId: MOCK_BRANCH.id },
  { id: 'room-204', roomNumber: '204', floor: 2, type: RoomType.CheckOut,    status: RoomStatus.OccupiedClean,  branchId: MOCK_BRANCH.id },

  // Floor 3
  { id: 'room-301', roomNumber: '301', floor: 3, type: RoomType.GeneralClean,status: RoomStatus.VacantReady,    branchId: MOCK_BRANCH.id },
  { id: 'room-302', roomNumber: '302', floor: 3, type: RoomType.ReadyClean,  status: RoomStatus.OutOfOrder,     branchId: MOCK_BRANCH.id, notes: 'Plumbing issue' },
  { id: 'room-303', roomNumber: '303', floor: 3, type: RoomType.CheckOut,    status: RoomStatus.VacantDirty,    branchId: MOCK_BRANCH.id },
  { id: 'room-304', roomNumber: '304', floor: 3, type: RoomType.GeneralClean,status: RoomStatus.DoNotDisturb,   branchId: MOCK_BRANCH.id },
];
