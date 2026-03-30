/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

// FCM Background Handler stub
// TODO: When Firebase credentials are ready, uncomment:
// import messaging from '@react-native-firebase/messaging';
// messaging().setBackgroundMessageHandler(async remoteMessage => {
//   console.log('[FCM] Background message:', remoteMessage);
// });

AppRegistry.registerComponent(appName, () => App);
