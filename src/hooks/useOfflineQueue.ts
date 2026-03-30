import { useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/rootReducer';
import { AppDispatch } from '@/store';
import { dequeue, incrementRetry, moveToDeadLetter } from '@/store/slices/offlineSlice';
import { pushToast } from '@/store/slices/uiSlice';
import { Config } from '@/constants/config';
import { apiClient } from '@/api/client';

export function useOfflineQueue() {
  const dispatch = useDispatch<AppDispatch>();
  const isOnline = useSelector((state: RootState) => state.offline.isOnline);
  const queue = useSelector((state: RootState) => state.offline.queue);
  const wasOffline = useRef(false);

  useEffect(() => {
    if (!isOnline) {
      wasOffline.current = true;
      return;
    }

    // Only drain when transitioning from offline → online
    if (!wasOffline.current || queue.length === 0) return;
    wasOffline.current = false;

    (async () => {
      for (const action of queue) {
        try {
          await apiClient.request({
            url: action.endpoint,
            method: action.method,
            data: action.payload,
          });
          dispatch(dequeue(action.id));
        } catch {
          if (action.retryCount >= Config.OFFLINE_MAX_RETRIES) {
            dispatch(moveToDeadLetter(action.id));
            dispatch(pushToast({
              id: `dead-letter-${action.id}`,
              message: 'Some offline actions could not be synced. Please contact your supervisor.',
              type: 'error',
              duration: 6000,
            }));
          } else {
            dispatch(incrementRetry(action.id));
          }
        }
      }
    })();
  }, [isOnline, queue, dispatch]);
}
