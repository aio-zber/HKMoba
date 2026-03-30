import React from 'react';
import { View, Text } from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/rootReducer';

export default function OfflineBanner() {
  const isOnline = useSelector((state: RootState) => state.offline.isOnline);
  const queueLength = useSelector((state: RootState) => state.offline.queue.length);

  if (isOnline) return null;

  return (
    <View className="bg-offline py-2 px-4 items-center flex-row justify-center gap-1.5">
      <View className="w-1.5 h-1.5 rounded-full bg-warning" />
      <Text className="text-white text-[12px] font-medium tracking-[0.3px]">
        Offline mode{queueLength > 0 ? ` — ${queueLength} action${queueLength > 1 ? 's' : ''} queued` : ''}
      </Text>
    </View>
  );
}
