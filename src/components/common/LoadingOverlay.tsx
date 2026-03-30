import React from 'react';
import { View, ActivityIndicator } from 'react-native';

interface LoadingOverlayProps {
  visible: boolean;
}

export default function LoadingOverlay({ visible }: LoadingOverlayProps) {
  if (!visible) return null;
  return (
    <View className="absolute inset-0 bg-black/50 justify-center items-center z-[999]">
      <ActivityIndicator size="large" color="#0D9488" />
    </View>
  );
}
