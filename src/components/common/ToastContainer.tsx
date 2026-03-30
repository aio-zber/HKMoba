import React, { useEffect } from 'react';
import { View, Text, Animated } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store/rootReducer';
import { AppDispatch } from '@/store';
import { removeToast, Toast } from '@/store/slices/uiSlice';

const TOAST_COLORS: Record<Toast['type'], string> = {
  success: '#10B981',
  error: '#EF4444',
  warning: '#F59E0B',
  info: '#3B82F6',
};

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useDispatch<AppDispatch>();
  const opacity = React.useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    const timer = setTimeout(() => {
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
        dispatch(removeToast(toast.id));
      });
    }, toast.duration ?? 3000);
    return () => clearTimeout(timer);
  }, [dispatch, opacity, toast.duration, toast.id]);

  return (
    <Animated.View
      className="bg-navy rounded-2xl p-3.5 border-l-4"
      style={{ borderLeftColor: TOAST_COLORS[toast.type], opacity }}>
      <Text className="text-white text-sm font-medium">{toast.message}</Text>
    </Animated.View>
  );
}

export default function ToastContainer() {
  const toasts = useSelector((state: RootState) => state.ui.toastQueue);

  if (toasts.length === 0) return null;

  return (
    <View
      className="absolute left-4 right-4 gap-2 z-[1000]"
      style={{ bottom: 90 }}
      pointerEvents="none">
      {toasts.map(t => <ToastItem key={t.id} toast={t} />)}
    </View>
  );
}
