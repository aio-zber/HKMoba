import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { Room } from '@/types/domain.types';
import { roomsService } from '@/services/rooms.service';

interface RoomsState {
  rooms: Room[];
  isLoading: boolean;
  error: string | null;
}

const initialState: RoomsState = {
  rooms: [],
  isLoading: false,
  error: null,
};

export const fetchRoomsThunk = createAsyncThunk('rooms/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await roomsService.getRooms();
  } catch (err: unknown) {
    return rejectWithValue(err instanceof Error ? err.message : 'Failed to load rooms');
  }
});

const roomsSlice = createSlice({
  name: 'rooms',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(fetchRoomsThunk.pending, state => { state.isLoading = true; state.error = null; })
      .addCase(fetchRoomsThunk.fulfilled, (state, action) => {
        state.isLoading = false;
        state.rooms = action.payload;
      })
      .addCase(fetchRoomsThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      });
  },
});

export default roomsSlice.reducer;
