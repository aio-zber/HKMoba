// FCM stub — activate when google-services.json & GoogleService-Info.plist are available
import { storageGet, storageSet, StorageKeys } from '@/utils/storage';

async function registerToken(_userId: string, _branchId: string): Promise<void> {
  // TODO: Replace with real FCM implementation when Firebase credentials are ready:
  //
  // import messaging from '@react-native-firebase/messaging';
  // const token = await messaging().getToken();
  // const stored = await storageGet<string>(StorageKeys.FCM_TOKEN);
  // if (stored !== token) {
  //   await apiClient.post(ENDPOINTS.NOTIFICATIONS.REGISTER_TOKEN, {
  //     fcm_token: token, user_id: userId, branch_id: branchId,
  //   });
  //   await storageSet(StorageKeys.FCM_TOKEN, token);
  // }
  console.log('[FCM] Token registration stubbed — add Firebase credentials to activate');
}

async function getStoredToken(): Promise<string | null> {
  return storageGet<string>(StorageKeys.FCM_TOKEN);
}

async function clearToken(): Promise<void> {
  await storageSet(StorageKeys.FCM_TOKEN, null);
}

export const notificationsService = { registerToken, getStoredToken, clearToken };
