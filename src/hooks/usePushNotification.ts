// FCM stub — activate when Firebase credentials are ready
// import messaging from '@react-native-firebase/messaging';
import { useEffect } from 'react';
import { notificationsService } from '@/services/notifications.service';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/rootReducer';

export function usePushNotification() {
  const user = useSelector((state: RootState) => state.auth.user);

  useEffect(() => {
    if (!user) return;

    // TODO: When Firebase is configured, replace this with:
    // 1. messaging().requestPermission()
    // 2. messaging().getToken() → register with backend
    // 3. messaging().onMessage() → foreground handler
    // 4. messaging().setBackgroundMessageHandler() → background handler
    // 5. messaging().getInitialNotification() → killed state deep link

    notificationsService.registerToken(user.id, user.branchId);
  }, [user]);
}
