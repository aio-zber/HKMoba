import { combineReducers } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import tasksReducer from './slices/tasksSlice';
import roomsReducer from './slices/roomsSlice';
import inspectionReducer from './slices/inspectionSlice';
import maintenanceReducer from './slices/maintenanceSlice';
import offlineReducer from './slices/offlineSlice';
import uiReducer from './slices/uiSlice';

export const rootReducer = combineReducers({
  auth: authReducer,
  tasks: tasksReducer,
  rooms: roomsReducer,
  inspection: inspectionReducer,
  maintenance: maintenanceReducer,
  offline: offlineReducer,
  ui: uiReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
