import { RoomStatus } from '@/types/enums';

export const RoomStatusConfig: Record<
  RoomStatus,
  { label: string; shortLabel: string; color: string; bgColor: string }
> = {
  [RoomStatus.VacantDirty]: {
    label: 'Vacant Dirty',
    shortLabel: 'VD',
    color: '#EF4444',
    bgColor: '#FEF2F2',
  },
  [RoomStatus.Cleaning]: {
    label: 'Cleaning',
    shortLabel: 'CLN',
    color: '#F59E0B',
    bgColor: '#FFFBEB',
  },
  [RoomStatus.VacantClean]: {
    label: 'Vacant Clean',
    shortLabel: 'VC',
    color: '#3B82F6',
    bgColor: '#EFF6FF',
  },
  [RoomStatus.VacantReady]: {
    label: 'Vacant Ready',
    shortLabel: 'VR',
    color: '#22C55E',
    bgColor: '#F0FDF4',
  },
  [RoomStatus.OccupiedDirty]: {
    label: 'Occupied Dirty',
    shortLabel: 'OD',
    color: '#F97316',
    bgColor: '#FFF7ED',
  },
  [RoomStatus.OccupiedClean]: {
    label: 'Occupied Clean',
    shortLabel: 'OC',
    color: '#14B8A6',
    bgColor: '#F0FDFA',
  },
  [RoomStatus.OutOfOrder]: {
    label: 'Out of Order',
    shortLabel: 'OOO',
    color: '#8B5CF6',
    bgColor: '#F5F3FF',
  },
  [RoomStatus.DoNotDisturb]: {
    label: 'Do Not Disturb',
    shortLabel: 'DND',
    color: '#64748B',
    bgColor: '#F1F5F9',
  },
};
