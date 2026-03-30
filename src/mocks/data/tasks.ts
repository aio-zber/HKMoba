import { Task } from '@/types/domain.types';
import { TaskStatus } from '@/types/enums';
import { MOCK_USERS, MOCK_BRANCH } from './users';
import { MOCK_ROOMS } from './rooms';

const ra = MOCK_USERS[0];
const now = new Date().toISOString();
const yesterday = new Date(Date.now() - 86400000).toISOString();

export const MOCK_TASKS: Task[] = [
  {
    id: 'task-001',
    roomId: 'room-101',
    room: MOCK_ROOMS[0],
    assignedTo: ra.id,
    assignedUser: ra,
    status: TaskStatus.Assigned,
    priority: 1,
    branchId: MOCK_BRANCH.id,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'task-002',
    roomId: 'room-102',
    room: MOCK_ROOMS[1],
    assignedTo: ra.id,
    assignedUser: ra,
    status: TaskStatus.Assigned,
    priority: 2,
    branchId: MOCK_BRANCH.id,
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'task-003',
    roomId: 'room-303',
    room: MOCK_ROOMS[10],
    assignedTo: ra.id,
    assignedUser: ra,
    status: TaskStatus.Assigned,
    priority: 3,
    branchId: MOCK_BRANCH.id,
    createdAt: now,
    updatedAt: now,
  },
];

export const MOCK_COMPLETED_TASKS: Task[] = [
  {
    id: 'task-hist-001',
    roomId: 'room-103',
    room: MOCK_ROOMS[2],
    assignedTo: ra.id,
    assignedUser: ra,
    status: TaskStatus.Completed,
    priority: 0,
    startedAt: yesterday,
    finishedAt: new Date(Date.now() - 80000000).toISOString(),
    durationSeconds: 1480,
    branchId: MOCK_BRANCH.id,
    createdAt: yesterday,
    updatedAt: new Date(Date.now() - 80000000).toISOString(),
  },
];
