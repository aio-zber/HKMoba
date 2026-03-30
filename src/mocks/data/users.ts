import { User } from '@/types/domain.types';
import { UserRole } from '@/types/enums';

export const MOCK_BRANCH = {
  id: 'branch-001',
  name: 'Grand Horizon Hotel – Main',
  code: 'GHH-MAIN',
  timezone: 'Asia/Manila',
};

export const MOCK_USERS: User[] = [
  {
    id: 'user-ra-001',
    name: 'Maria Santos',
    email: 'ra@hotel.com',
    role: UserRole.RoomAttendant,
    branchId: MOCK_BRANCH.id,
    branch: MOCK_BRANCH,
    isActive: true,
  },
  {
    id: 'user-sup-001',
    name: 'Carlo Reyes',
    email: 'supervisor@hotel.com',
    role: UserRole.Supervisor,
    branchId: MOCK_BRANCH.id,
    branch: MOCK_BRANCH,
    isActive: true,
  },
  {
    id: 'user-maint-001',
    name: 'Jose Dela Cruz',
    email: 'maintenance@hotel.com',
    role: UserRole.Maintenance,
    branchId: MOCK_BRANCH.id,
    branch: MOCK_BRANCH,
    isActive: true,
  },
];

export const MOCK_CREDENTIALS: Record<string, { password: string; userId: string }> = {
  'ra@hotel.com': { password: 'password123', userId: 'user-ra-001' },
  'supervisor@hotel.com': { password: 'password123', userId: 'user-sup-001' },
  'maintenance@hotel.com': { password: 'password123', userId: 'user-maint-001' },
};
