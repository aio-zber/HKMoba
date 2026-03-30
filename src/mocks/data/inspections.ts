import { Inspection } from '@/types/domain.types';
import { InspectionDecision } from '@/types/enums';
import { MOCK_USERS, MOCK_BRANCH } from './users';
import { MOCK_ROOMS } from './rooms';

const supervisor = MOCK_USERS[1];

const hoursAgo = (h: number) => new Date(Date.now() - h * 60 * 60 * 1000).toISOString();
const minutesAgo = (m: number) => new Date(Date.now() - m * 60 * 1000).toISOString();

export const MOCK_INSPECTIONS: Inspection[] = [
  {
    id: 'insp-001',
    taskId: 'task-done-001',
    roomId: 'room-201',
    room: MOCK_ROOMS[4],
    supervisorId: supervisor.id,
    supervisor,
    branchId: MOCK_BRANCH.id,
    createdAt: minutesAgo(45),
  },
  {
    id: 'insp-002',
    taskId: 'task-done-002',
    roomId: 'room-202',
    room: MOCK_ROOMS[5],
    supervisorId: supervisor.id,
    supervisor,
    branchId: MOCK_BRANCH.id,
    createdAt: minutesAgo(20),
  },
];

export const MOCK_COMPLETED_INSPECTIONS: Inspection[] = [
  {
    id: 'insp-hist-001',
    taskId: 'task-hist-001',
    roomId: 'room-301',
    room: MOCK_ROOMS[8],
    supervisorId: supervisor.id,
    supervisor,
    branchId: MOCK_BRANCH.id,
    createdAt: hoursAgo(4),
    inspectedAt: hoursAgo(3),
    decision: InspectionDecision.Approved,
  },
  {
    id: 'insp-hist-002',
    taskId: 'task-hist-002',
    roomId: 'room-103',
    room: MOCK_ROOMS[2],
    supervisorId: supervisor.id,
    supervisor,
    branchId: MOCK_BRANCH.id,
    createdAt: hoursAgo(5),
    inspectedAt: hoursAgo(4),
    decision: InspectionDecision.Rejected,
    rejectionReason: 'Bathroom tiles not properly scrubbed. Please re-clean.',
  },
  {
    id: 'insp-hist-003',
    taskId: 'task-hist-003',
    roomId: 'room-204',
    room: MOCK_ROOMS[7],
    supervisorId: supervisor.id,
    supervisor,
    branchId: MOCK_BRANCH.id,
    createdAt: hoursAgo(7),
    inspectedAt: hoursAgo(6),
    decision: InspectionDecision.Approved,
  },
  {
    id: 'insp-hist-004',
    taskId: 'task-hist-004',
    roomId: 'room-304',
    room: MOCK_ROOMS[11],
    supervisorId: supervisor.id,
    supervisor,
    branchId: MOCK_BRANCH.id,
    createdAt: hoursAgo(9),
    inspectedAt: hoursAgo(8),
    decision: InspectionDecision.Approved,
  },
];
