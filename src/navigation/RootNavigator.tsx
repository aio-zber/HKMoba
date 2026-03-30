import React, { createRef } from 'react';
import { NavigationContainerRef, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/rootReducer';
import { UserRole } from '@/types/enums';
import { Colors } from '@/constants/colors';
import { RootStackParamList } from './types';
import AuthNavigator from './AuthNavigator';
import RANavigator from './RANavigator';
import SupervisorNavigator from './SupervisorNavigator';
import MaintenanceNavigator from './MaintenanceNavigator';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { useOfflineQueue } from '@/hooks/useOfflineQueue';
import { usePushNotification } from '@/hooks/usePushNotification';
import ToastContainer from '@/components/common/ToastContainer';
import ErrorBoundary from '@/components/common/ErrorBoundary';

export const navigationRef = createRef<NavigationContainerRef<RootStackParamList>>();

const Stack = createNativeStackNavigator<RootStackParamList>();

function AppNavigator() {
  const { isAuthenticated, role } = useSelector((state: RootState) => state.auth);

  // Global hooks that run for all authenticated users
  useNetworkStatus();
  useOfflineQueue();
  usePushNotification();

  if (!isAuthenticated) {
    return (
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Auth" component={AuthNavigator} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {role === UserRole.RoomAttendant && (
        <Stack.Screen name="RA" component={RANavigator} />
      )}
      {role === UserRole.Supervisor && (
        <Stack.Screen name="Supervisor" component={SupervisorNavigator} />
      )}
      {role === UserRole.Maintenance && (
        <Stack.Screen name="Maintenance" component={MaintenanceNavigator} />
      )}
    </Stack.Navigator>
  );
}

export default function RootNavigator() {
  return (
    <NavigationContainer ref={navigationRef} theme={{
      dark: false,
      colors: {
        primary: Colors.primary,
        background: Colors.background,
        card: Colors.surface,
        text: Colors.textPrimary,
        border: Colors.border,
        notification: Colors.accent,
      },
      fonts: {
        regular: { fontFamily: 'System', fontWeight: '400' },
        medium: { fontFamily: 'System', fontWeight: '500' },
        bold: { fontFamily: 'System', fontWeight: '700' },
        heavy: { fontFamily: 'System', fontWeight: '800' },
      },
    }}>
      <ErrorBoundary fallbackLabel="A navigation error occurred. Please restart the app.">
        <AppNavigator />
      </ErrorBoundary>
      <ToastContainer />
    </NavigationContainer>
  );
}
