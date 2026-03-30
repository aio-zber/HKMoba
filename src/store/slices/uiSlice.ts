import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'warning' | 'info';
  duration?: number;
}

interface UIState {
  globalLoading: boolean;
  toastQueue: Toast[];
}

const initialState: UIState = {
  globalLoading: false,
  toastQueue: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setGlobalLoading(state, action: PayloadAction<boolean>) {
      state.globalLoading = action.payload;
    },
    pushToast(state, action: PayloadAction<Toast>) {
      state.toastQueue.push(action.payload);
    },
    removeToast(state, action: PayloadAction<string>) {
      state.toastQueue = state.toastQueue.filter(t => t.id !== action.payload);
    },
    clearToasts(state) {
      state.toastQueue = [];
    },
  },
});

export const { setGlobalLoading, pushToast, removeToast, clearToasts } = uiSlice.actions;
export default uiSlice.reducer;
