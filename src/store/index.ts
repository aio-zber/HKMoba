import { configureStore } from '@reduxjs/toolkit';
import { persistStore, persistReducer, FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER } from 'redux-persist';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createTransform } from 'redux-persist';
import { rootReducer, RootState } from './rootReducer';

// Only persist active task fields from tasksSlice (not the full task list)
const tasksTransform = createTransform(
  // inbound — save only what we need
  (state: RootState['tasks']) => ({
    activeTask: state.activeTask,
    activeTaskStartedAt: state.activeTaskStartedAt,
  }),
  // outbound — merge with initial state defaults
  (state) => ({
    myTasks: [],
    completedTasks: [],
    isLoadingQueue: false,
    isUpdating: false,
    error: null,
    ...state,
  }),
  { whitelist: ['tasks'] }
);

const persistConfig = {
  key: 'hkmoba-root',
  storage: AsyncStorage,
  whitelist: ['auth', 'offline', 'tasks'],
  transforms: [tasksTransform],
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const persistedReducer = persistReducer(persistConfig, rootReducer as any);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }),
});

export const persistor = persistStore(store);

export type AppDispatch = typeof store.dispatch;
