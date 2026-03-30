import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Inspection } from '@/types/domain.types';
import { inspectionService } from '@/services/inspection.service';

interface InspectionState {
  pendingQueue: Inspection[];
  pendingCount: number;
  completedInspections: Inspection[];
  isLoading: boolean;
  isLoadingHistory: boolean;
  isUpdating: boolean;
  error: string | null;
}

const initialState: InspectionState = {
  pendingQueue: [],
  pendingCount: 0,
  completedInspections: [],
  isLoading: false,
  isLoadingHistory: false,
  isUpdating: false,
  error: null,
};

export const fetchInspectionQueueThunk = createAsyncThunk(
  'inspection/fetchQueue',
  async (_, { rejectWithValue }) => {
    try {
      return await inspectionService.getPendingQueue();
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to load inspection queue');
    }
  }
);

export const fetchCompletedInspectionsThunk = createAsyncThunk(
  'inspection/fetchCompleted',
  async (_, { rejectWithValue }) => {
    try {
      return await inspectionService.getCompletedInspections();
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to load inspection history');
    }
  }
);

export const approveRoomThunk = createAsyncThunk(
  'inspection/approve',
  async (inspectionId: string, { rejectWithValue }) => {
    try {
      await inspectionService.approveRoom(inspectionId);
      return inspectionId;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to approve room');
    }
  }
);

export const rejectRoomThunk = createAsyncThunk(
  'inspection/reject',
  async ({ inspectionId, reason }: { inspectionId: string; reason: string }, { rejectWithValue }) => {
    try {
      await inspectionService.rejectRoom(inspectionId, reason);
      return inspectionId;
    } catch (err: unknown) {
      return rejectWithValue(err instanceof Error ? err.message : 'Failed to reject room');
    }
  }
);

const inspectionSlice = createSlice({
  name: 'inspection',
  initialState,
  reducers: {
    clearError(state) { state.error = null; },
    incrementPendingCount(state) { state.pendingCount += 1; },
  },
  extraReducers: builder => {
    builder
      // Pending queue
      .addCase(fetchInspectionQueueThunk.pending, state => { state.isLoading = true; state.error = null; })
      .addCase(fetchInspectionQueueThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.pendingQueue = action.payload;
        state.pendingCount = action.payload.length;
      })
      .addCase(fetchInspectionQueueThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      // Completed history
      .addCase(fetchCompletedInspectionsThunk.pending, state => { state.isLoadingHistory = true; })
      .addCase(fetchCompletedInspectionsThunk.fulfilled, (state, action) => {
        state.isLoadingHistory = false;
        state.completedInspections = action.payload;
      })
      .addCase(fetchCompletedInspectionsThunk.rejected, state => { state.isLoadingHistory = false; })
      // Approve
      .addCase(approveRoomThunk.pending, state => { state.isUpdating = true; })
      .addCase(approveRoomThunk.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.pendingQueue = state.pendingQueue.filter(i => i.id !== action.payload);
        state.pendingCount = state.pendingQueue.length;
      })
      .addCase(approveRoomThunk.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      })
      // Reject
      .addCase(rejectRoomThunk.pending, state => { state.isUpdating = true; })
      .addCase(rejectRoomThunk.fulfilled, (state, action) => {
        state.isUpdating = false;
        state.pendingQueue = state.pendingQueue.filter(i => i.id !== action.payload);
        state.pendingCount = state.pendingQueue.length;
      })
      .addCase(rejectRoomThunk.rejected, (state, action) => {
        state.isUpdating = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearError, incrementPendingCount } = inspectionSlice.actions;
export default inspectionSlice.reducer;
