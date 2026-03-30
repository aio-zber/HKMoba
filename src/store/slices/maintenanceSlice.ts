import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { MaintenanceRequest } from '@/types/domain.types';
import { maintenanceService } from '@/services/maintenance.service';
import { MaintenanceStatus } from '@/types/enums';

interface MaintenanceState {
  requests: MaintenanceRequest[];        // maintenance staff's own requests
  allRequests: MaintenanceRequest[];     // supervisor view — all branch requests
  isLoading: boolean;
  isLoadingAll: boolean;
  isUpdating: boolean;
  isSubmitting: boolean;
  error: string | null;
}

const initialState: MaintenanceState = {
  requests: [],
  allRequests: [],
  isLoading: false,
  isLoadingAll: false,
  isUpdating: false,
  isSubmitting: false,
  error: null,
};

export const fetchMaintenanceRequestsThunk = createAsyncThunk(
  'maintenance/fetchRequests',
  async (_, { rejectWithValue }) => {
    try { return await maintenanceService.getMyRequests(); }
    catch (err: unknown) { return rejectWithValue(err instanceof Error ? err.message : 'Failed to load requests'); }
  }
);

export const fetchAllMaintenanceThunk = createAsyncThunk(
  'maintenance/fetchAll',
  async (_, { rejectWithValue }) => {
    try { return await maintenanceService.getAllRequests(); }
    catch (err: unknown) { return rejectWithValue(err instanceof Error ? err.message : 'Failed to load requests'); }
  }
);

export const createMaintenanceRequestThunk = createAsyncThunk(
  'maintenance/create',
  async (payload: { roomId: string; category: string; description: string; reportedBy: string; taskId?: string; blockedCleaning?: boolean }, { rejectWithValue }) => {
    try { return await maintenanceService.createRequest(payload); }
    catch (err: unknown) { return rejectWithValue(err instanceof Error ? err.message : 'Failed to submit request'); }
  }
);

export const escalateMaintenanceThunk = createAsyncThunk(
  'maintenance/escalate',
  async ({ id, note }: { id: string; note: string }, { rejectWithValue }) => {
    try { return await maintenanceService.escalateRequest(id, note); }
    catch (err: unknown) { return rejectWithValue(err instanceof Error ? err.message : 'Failed to escalate request'); }
  }
);

export const updateMaintenanceStatusThunk = createAsyncThunk(
  'maintenance/updateStatus',
  async ({ id, status }: { id: string; status: MaintenanceStatus }, { rejectWithValue }) => {
    try { return await maintenanceService.updateStatus(id, status); }
    catch (err: unknown) { return rejectWithValue(err instanceof Error ? err.message : 'Failed to update status'); }
  }
);

const maintenanceSlice = createSlice({
  name: 'maintenance',
  initialState,
  reducers: {
    clearError(state) { state.error = null; },
  },
  extraReducers: builder => {
    builder
      // fetch my requests (maintenance staff)
      .addCase(fetchMaintenanceRequestsThunk.pending, state => { state.isLoading = true; state.error = null; })
      .addCase(fetchMaintenanceRequestsThunk.fulfilled, (state, action) => { state.isLoading = false; state.requests = action.payload; })
      .addCase(fetchMaintenanceRequestsThunk.rejected, (state, action) => { state.isLoading = false; state.error = action.payload as string; })

      // fetch all requests (supervisor)
      .addCase(fetchAllMaintenanceThunk.pending, state => { state.isLoadingAll = true; })
      .addCase(fetchAllMaintenanceThunk.fulfilled, (state, action) => { state.isLoadingAll = false; state.allRequests = action.payload; })
      .addCase(fetchAllMaintenanceThunk.rejected, state => { state.isLoadingAll = false; })

      // create new request (RA / supervisor)
      .addCase(createMaintenanceRequestThunk.pending, state => { state.isSubmitting = true; state.error = null; })
      .addCase(createMaintenanceRequestThunk.fulfilled, (state, action) => {
        state.isSubmitting = false;
        state.requests = [action.payload, ...state.requests];
        state.allRequests = [action.payload, ...state.allRequests];
      })
      .addCase(createMaintenanceRequestThunk.rejected, (state, action) => { state.isSubmitting = false; state.error = action.payload as string; })

      // update status
      .addCase(updateMaintenanceStatusThunk.pending, state => { state.isUpdating = true; })
      .addCase(updateMaintenanceStatusThunk.fulfilled, (state, action) => {
        state.isUpdating = false;
        const update = (list: MaintenanceRequest[]) => {
          const idx = list.findIndex(r => r.id === action.payload.id);
          if (idx !== -1) list[idx] = action.payload;
        };
        update(state.requests);
        update(state.allRequests);
      })
      .addCase(updateMaintenanceStatusThunk.rejected, (state, action) => { state.isUpdating = false; state.error = action.payload as string; })

      // escalate request
      .addCase(escalateMaintenanceThunk.pending, state => { state.isUpdating = true; })
      .addCase(escalateMaintenanceThunk.fulfilled, (state, action) => {
        state.isUpdating = false;
        const update = (list: MaintenanceRequest[]) => {
          const idx = list.findIndex(r => r.id === action.payload.id);
          if (idx !== -1) list[idx] = action.payload;
        };
        update(state.requests);
        update(state.allRequests);
      })
      .addCase(escalateMaintenanceThunk.rejected, (state, action) => { state.isUpdating = false; state.error = action.payload as string; });
  },
});

export const { clearError } = maintenanceSlice.actions;
export default maintenanceSlice.reducer;
