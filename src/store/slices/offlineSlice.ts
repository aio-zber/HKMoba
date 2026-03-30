import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { OfflineAction } from '@/types/api.types';

interface OfflineState {
  isOnline: boolean;
  queue: OfflineAction[];
  deadLetters: OfflineAction[]; // actions that exceeded max retries
}

const initialState: OfflineState = {
  isOnline: true,
  queue: [],
  deadLetters: [],
};

const offlineSlice = createSlice({
  name: 'offline',
  initialState,
  reducers: {
    setIsOnline(state, action: PayloadAction<boolean>) {
      state.isOnline = action.payload;
    },
    enqueue(state, action: PayloadAction<OfflineAction>) {
      // Prevent duplicates by id
      if (!state.queue.find(a => a.id === action.payload.id)) {
        state.queue.push(action.payload);
      }
    },
    dequeue(state, action: PayloadAction<string>) {
      state.queue = state.queue.filter(a => a.id !== action.payload);
    },
    incrementRetry(state, action: PayloadAction<string>) {
      const item = state.queue.find(a => a.id === action.payload);
      if (item) item.retryCount += 1;
    },
    moveToDeadLetter(state, action: PayloadAction<string>) {
      const item = state.queue.find(a => a.id === action.payload);
      if (item) {
        state.deadLetters.push(item);
        state.queue = state.queue.filter(a => a.id !== action.payload);
      }
    },
    clearDeadLetters(state) {
      state.deadLetters = [];
    },
  },
});

export const {
  setIsOnline,
  enqueue,
  dequeue,
  incrementRetry,
  moveToDeadLetter,
  clearDeadLetters,
} = offlineSlice.actions;
export default offlineSlice.reducer;
