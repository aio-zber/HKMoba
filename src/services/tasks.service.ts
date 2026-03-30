import { Config } from '@/constants/config';
import { Task } from '@/types/domain.types';
import { RoomStatus, TaskStatus } from '@/types/enums';
import { MOCK_TASKS, MOCK_COMPLETED_TASKS } from '@/mocks/data/tasks';
import { MOCK_USERS } from '@/mocks/data/users';
import { apiClient } from '@/api/client';
import { ENDPOINTS } from '@/api/endpoints';
import { addPendingInspection } from '@/services/inspection.service';
import { updateMockRoomStatus } from '@/services/rooms.service';

// In-memory state for mock (simulates server-side task state)
let mockQueue = [...MOCK_TASKS];
let mockCompleted = [...MOCK_COMPLETED_TASKS];
let mockActiveTask: Task | null = null;

async function getMyQueue(): Promise<Task[]> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 400));
    return [...mockQueue];
  }
  const response = await apiClient.get(ENDPOINTS.TASKS.MY_QUEUE);
  return response.data.data;
}

async function startTask(taskId: string): Promise<Task> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 300));
    const task = mockQueue.find(t => t.id === taskId);
    if (!task) throw new Error('Task not found');
    const started: Task = {
      ...task,
      status: TaskStatus.InProgress,
      startedAt: new Date().toISOString(),
      room: { ...task.room, status: RoomStatus.Cleaning },
    };
    mockActiveTask = started;
    mockQueue = mockQueue.filter(t => t.id !== taskId);
    updateMockRoomStatus(task.roomId, RoomStatus.Cleaning);
    return started;
  }
  const response = await apiClient.post(ENDPOINTS.TASKS.START(taskId));
  return response.data.data;
}

async function finishTask(taskId: string): Promise<Task> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 300));
    if (!mockActiveTask || mockActiveTask.id !== taskId) throw new Error('No active task with that id');
    const now = new Date().toISOString();
    const finished: Task = {
      ...mockActiveTask,
      status: TaskStatus.Completed,
      finishedAt: now,
      durationSeconds: mockActiveTask.startedAt
        ? Math.floor((Date.now() - new Date(mockActiveTask.startedAt).getTime()) / 1000)
        : 0,
      // Room transitions to VacantClean — awaiting supervisor inspection
      room: { ...mockActiveTask.room, status: RoomStatus.VacantClean },
    };
    mockCompleted = [finished, ...mockCompleted];

    // Create inspection record and push to supervisor's queue
    const supervisor = MOCK_USERS.find(u => u.role === 'supervisor') ?? MOCK_USERS[1];
    addPendingInspection({
      id: `insp-${taskId}`,
      taskId,
      task: finished,
      roomId: finished.roomId,
      room: finished.room,
      supervisorId: supervisor.id,
      supervisor,
      branchId: finished.branchId,
      createdAt: now,
    });

    updateMockRoomStatus(finished.roomId, RoomStatus.VacantClean);
    mockActiveTask = null;
    return finished;
  }
  const response = await apiClient.post(ENDPOINTS.TASKS.FINISH(taskId));
  return response.data.data;
}

async function abandonTask(taskId: string): Promise<Task> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 300));
    if (!mockActiveTask || mockActiveTask.id !== taskId) throw new Error('No active task with that id');
    const now = new Date().toISOString();
    const abandoned: Task = {
      ...mockActiveTask,
      status: TaskStatus.Cancelled,
      finishedAt: now,
      durationSeconds: mockActiveTask.startedAt
        ? Math.floor((Date.now() - new Date(mockActiveTask.startedAt).getTime()) / 1000)
        : 0,
      room: { ...mockActiveTask.room, status: RoomStatus.OutOfOrder },
    };
    mockCompleted = [abandoned, ...mockCompleted];
    updateMockRoomStatus(abandoned.roomId, RoomStatus.OutOfOrder);
    mockActiveTask = null;
    return abandoned;
  }
  const response = await apiClient.post(ENDPOINTS.TASKS.ABANDON(taskId));
  return response.data.data;
}

async function getCompletedTasks(): Promise<Task[]> {
  if (Config.USE_MOCK) {
    await new Promise<void>(r => setTimeout(r, 300));
    return [...mockCompleted];
  }
  const response = await apiClient.get(ENDPOINTS.TASKS.COMPLETED);
  return response.data.data;
}

export const tasksService = { getMyQueue, startTask, finishTask, abandonTask, getCompletedTasks };
