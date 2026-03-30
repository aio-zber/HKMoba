import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Task } from '@/types/domain.types';
import { tasksService } from '@/services/tasks.service';
import { TaskStatus } from '@/types/enums';
import { incrementPendingCount } from '@/store/slices/inspectionSlice';

interface TasksState {
  myTasks: Task[];
  completedTasks: Task[];
  activeTask: Task | null;
  activeTaskStartedAt: string | null; // ISO string — persisted for timer recovery
  isLoadingQueue: boolean;
  isUpdating: boolean;
  error: string | null;
}

const initialState: TasksState = {
  myTasks: [],
  completedTasks: [],
  activeTask: null,
  activeTaskStartedAt: null,
  isLoadingQueue: false,
  isUpdating: false,
  error: null,
};

export const fetchMyQueueThunk = createAsyncThunk('tasks/fetchMyQueue', async (_, { rejectWithValue }) => {
  try {
    return await tasksService.getMyQueue();
  } catch (err: unknown) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to load queue');
  }
});

export const startTaskThunk = createAsyncThunk(
  'tasks/startTask',
  async (taskId: string, { rejectWithValue }) => {
    try {
      return await tasksService.startTask(taskId);
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to start task');
    }
  }
);

export const finishTaskThunk = createAsyncThunk(
  'tasks/finishTask',
  async (taskId: string, { dispatch, rejectWithValue }) => {
    try {
      const task = await tasksService.finishTask(taskId);
      // Room has moved to PendingInspection — notify supervisor badge count
      dispatch(incrementPendingCount());
      return task;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to finish task');
    }
  }
);

export const abandonTaskThunk = createAsyncThunk(
  'tasks/abandonTask',
  async (taskId: string, { rejectWithValue }) => {
    try {
      return await tasksService.abandonTask(taskId);
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to abandon task');
    }
  }
);

export const fetchCompletedTasksThunk = createAsyncThunk(
  'tasks/fetchCompleted',
  async (_, { rejectWithValue }) => {
    try {
      return await tasksService.getCompletedTasks();
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to load history');
    }
  }
);

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    // Optimistic update for offline start
    optimisticStartTask(state, action: PayloadAction<{ task: Task; startedAt: string }>) {
      const { task, startedAt } = action.payload;
      state.activeTask = { ...task, status: TaskStatus.InProgress, startedAt };
      state.activeTaskStartedAt = startedAt;
      state.myTasks = state.myTasks.filter(t => t.id !== task.id);
    },
    // Optimistic update for offline abandon (OOO)
    optimisticAbandonTask(state) {
      if (state.activeTask) {
        state.completedTasks = [
          { ...state.activeTask, status: TaskStatus.Cancelled },
          ...state.completedTasks,
        ];
      }
      state.activeTask = null;
      state.activeTaskStartedAt = null;
    },
    // Optimistic update for offline finish
    optimisticFinishTask(state) {
      if (state.activeTask) {
        state.completedTasks = [
          { ...state.activeTask, status: TaskStatus.Completed },
          ...state.completedTasks,
        ];
      }
      state.activeTask = null;
      state.activeTaskStartedAt = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchMyQueueThunk.pending, state => { state.isLoadingQueue = true; state.error = null; })
      .addCase(fetchMyQueueThunk.fulfilled, (state, action) => {
        state.isLoadingQueue = false;
        state.myTasks = action.payload;
      })
      .addCase(fetchMyQueueThunk.rejected, (state, action) => {
        state.isLoadingQueue = false;
        state.error = action.payload as string;
      })
      .addCase(startTaskThunk.pending, state => { state.isUpdating = true; })
      .addCase(startTaskThunk.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.activeTask = action.payload;
        state.activeTaskStartedAt = action.payload.startedAt ?? null;
        state.myTasks = state.myTasks.filter(t => t.id !== action.payload.id);
      })
      .addCase(startTaskThunk.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      })
      .addCase(finishTaskThunk.pending, state => { state.isUpdating = true; })
      .addCase(finishTaskThunk.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.completedTasks = [action.payload, ...state.completedTasks];
        state.activeTask = null;
        state.activeTaskStartedAt = null;
      })
      .addCase(finishTaskThunk.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      })
      .addCase(abandonTaskThunk.pending, state => { state.isUpdating = true; })
      .addCase(abandonTaskThunk.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.completedTasks = [action.payload, ...state.completedTasks];
        state.activeTask = null;
        state.activeTaskStartedAt = null;
      })
      .addCase(abandonTaskThunk.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      })
      .addCase(fetchCompletedTasksThunk.fulfilled, (state, action) => {
        state.completedTasks = action.payload;
      });
  },
});

export const { optimisticStartTask, optimisticAbandonTask, optimisticFinishTask, clearError } = tasksSlice.actions;
export default tasksSlice.reducer;
