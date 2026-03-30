import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '@/store';
import { setIsOnline } from '@/store/slices/offlineSlice';

export function useNetworkStatus() {
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    // Get initial state
    NetInfo.fetch().then(state => {
      dispatch(setIsOnline(state.isConnected ?? true));
    });

    // Subscribe to changes
    const unsubscribe = NetInfo.addEventListener(state => {
      dispatch(setIsOnline(state.isConnected ?? true));
    });

    return unsubscribe;
  }, [dispatch]);
}
