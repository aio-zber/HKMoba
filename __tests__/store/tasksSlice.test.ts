import tasksReducer, {
  optimisticStartTask,
  optimisticFinishTask,
  clearError,
} from '../../src/store/slices/tasksSlice';
import { Task } from '../../src/types/domain.types';
import { RoomStatus, RoomType, TaskStatus } from '../../src/types/enums';

const mockRoom = {
  id: 'room-101',
  roomNumber: '101',
  floor: 1,
  type: RoomType.CheckOut,
  status: RoomStatus.Dirty,
  branchId: 'branch-001',
};

const mockTask: Task = {
  id: 'task-001',
  roomId: 'room-101',
  room: mockRoom,
  assignedTo: 'user-ra-001',
  status: TaskStatus.Assigned,
  priority: 1,
  branchId: 'branch-001',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

const initialState = {
  myTasks: [mockTask],
  completedTasks: [],
  activeTask: null,
  activeTaskStartedAt: null,
  isLoadingQueue: false,
  isUpdating: false,
  error: null,
};

describe('tasksSlice', () => {
  it('returns initial state shape', () => {
    const state = tasksReducer(undefined, { type: '@@INIT' });
    expect(state.myTasks).toEqual([]);
    expect(state.activeTask).toBeNull();
    expect(state.activeTaskStartedAt).toBeNull();
  });

  it('optimisticStartTask moves task from queue to activeTask', () => {
    const startedAt = new Date().toISOString();
    const result = tasksReducer(initialState, optimisticStartTask({ task: mockTask, startedAt }));
    expect(result.activeTask?.id).toBe('task-001');
    expect(result.activeTask?.status).toBe(TaskStatus.InProgress);
    expect(result.activeTaskStartedAt).toBe(startedAt);
    expect(result.myTasks).toHaveLength(0);
  });

  it('optimisticFinishTask moves activeTask to completedTasks and clears it', () => {
    const startedAt = new Date().toISOString();
    const stateWithActive = tasksReducer(initialState, optimisticStartTask({ task: mockTask, startedAt }));
    const result = tasksReducer(stateWithActive, optimisticFinishTask());
    expect(result.activeTask).toBeNull();
    expect(result.activeTaskStartedAt).toBeNull();
    expect(result.completedTasks).toHaveLength(1);
    expect(result.completedTasks[0].status).toBe(TaskStatus.Completed);
  });

  it('clearError resets error', () => {
    const stateWithError = { ...initialState, error: 'Failed to load' };
    const result = tasksReducer(stateWithError, clearError());
    expect(result.error).toBeNull();
  });
});
