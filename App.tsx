import './global.css';
import React from 'react';
import { StatusBar } from 'react-native';
import { Provider } from 'react-redux';
import { PersistGate } from 'redux-persist/integration/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { enableScreens } from 'react-native-screens';
import { store, persistor } from '@/store';
import RootNavigator from '@/navigation/RootNavigator';
import LoadingOverlay from '@/components/common/LoadingOverlay';
import { applyAuthInterceptor } from '@/api/interceptors/authInterceptor';
import { applyOfflineInterceptor } from '@/api/interceptors/offlineInterceptor';
import { apiClient } from '@/api/client';

enableScreens();

applyOfflineInterceptor(apiClient);
applyAuthInterceptor(apiClient);

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={<LoadingOverlay visible />} persistor={persistor}>
        <SafeAreaProvider>
          <StatusBar barStyle="light-content" backgroundColor="#1B2A4A" />
          <RootNavigator />
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
}
