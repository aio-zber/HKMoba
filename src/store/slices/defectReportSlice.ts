// Phase 2 scaffold — Defect Reporting
// Activate when photo capture + backend endpoint are ready

import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface DefectReport {
  id: string;
  roomId: string;
  taskId: string;
  category: string;
  description: string;
  photoUris: string[]; // local URIs before upload, S3 URLs after
  uploadedPhotoUrls: string[];
  status: 'draft' | 'submitted';
  createdAt: string;
}

interface DefectReportState {
  drafts: DefectReport[];
  submitted: DefectReport[];
  isSubmitting: boolean;
  error: string | null;
}

const initialState: DefectReportState = {
  drafts: [],
  submitted: [],
  isSubmitting: false,
  error: null,
};

// TODO Phase 2: implement submitDefectReport thunk
// export const submitDefectReportThunk = createAsyncThunk(...)

const defectReportSlice = createSlice({
  name: 'defectReport',
  initialState,
  reducers: {
    saveDraft(state, action: PayloadAction<DefectReport>) {
      const idx = state.drafts.findIndex(d => d.id === action.payload.id);
      if (idx !== -1) {
        state.drafts[idx] = action.payload;
      } else {
        state.drafts.push(action.payload);
      }
    },
    discardDraft(state, action: PayloadAction<string>) {
      state.drafts = state.drafts.filter(d => d.id !== action.payload);
    },
    clearError(state) {
      state.error = null;
    },
  },
});

export const { saveDraft, discardDraft, clearError } = defectReportSlice.actions;
export default defectReportSlice.reducer;
