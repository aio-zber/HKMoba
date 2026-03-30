import React, { useCallback } from 'react';
import { View, Text, FlatList, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { fetchInspectionQueueThunk } from '@/store/slices/inspectionSlice';
import { SupervisorStackParamList } from '@/navigation/types';
import InspectionCard from '@/components/inspection/InspectionCard';
import { Inspection } from '@/types/domain.types';

type Nav = NativeStackNavigationProp<SupervisorStackParamList>;

export default function InspectionQueueScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<Nav>();
  const { pendingQueue, isLoading, pendingCount } = useSelector((state: RootState) => state.inspection);

  useFocusEffect(useCallback(() => { dispatch(fetchInspectionQueueThunk()); }, [dispatch]));

  return (
    <SafeAreaView className="flex-1 bg-cream">
      {/* Header */}
      <View className="px-5 pt-6 pb-4">
        <View className="flex-row items-center gap-2.5 mb-1">
          <Text className="text-[24px] font-extrabold text-ink tracking-tight">Inspect</Text>
          {pendingCount > 0 && (
            <View className="bg-info px-2 py-0.5 rounded-md">
              <Text className="text-[12px] text-white font-bold">{pendingCount}</Text>
            </View>
          )}
        </View>
        <Text className="text-[13px] text-ink-sub">
          {pendingCount === 0
            ? 'No rooms awaiting inspection.'
            : `${pendingCount} room${pendingCount > 1 ? 's' : ''} ready for review`}
        </Text>
      </View>

      <FlatList
        data={pendingQueue}
        keyExtractor={i => i.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={() => dispatch(fetchInspectionQueueThunk())} tintColor="#0D9488" />
        }
        ListHeaderComponent={
          pendingQueue.length > 0 ? (
            <View className="px-5 mb-2">
              <View className="flex-row items-center gap-2">
                <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">
                  Pending Inspection · {pendingCount}
                </Text>
                <View className="flex-1 h-px bg-divider" />
              </View>
            </View>
          ) : null
        }
        ItemSeparatorComponent={() => (
          <View className="h-px bg-divider" style={{ marginLeft: 20 + 4 + 14 + 32 + 12 }} />
        )}
        renderItem={({ item, index }) => (
          <InspectionRow
            item={item}
            index={index}
            total={pendingQueue.length}
            onPress={() => navigation.navigate('InspectionDetail', { inspectionId: item.id })}
          />
        )}
        ListEmptyComponent={
          <View className="items-center py-20 px-8">
            <View className="w-16 h-16 rounded-2xl bg-teal-50 items-center justify-center mb-4">
              <Text className="text-3xl">✓</Text>
            </View>
            <Text className="text-[17px] font-bold text-ink mb-2">All caught up!</Text>
            <Text className="text-[13px] text-ink-muted text-center leading-5">
              No rooms awaiting inspection right now.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function InspectionRow({
  item, index, total, onPress,
}: {
  item: Inspection; index: number; total: number; onPress: () => void;
}) {
  return (
    <View
      className="mx-5 bg-white overflow-hidden"
      style={{
        borderTopLeftRadius: index === 0 ? 12 : 0,
        borderTopRightRadius: index === 0 ? 12 : 0,
        borderBottomLeftRadius: index === total - 1 ? 12 : 0,
        borderBottomRightRadius: index === total - 1 ? 12 : 0,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        borderBottomWidth: index === total - 1 ? 1 : 0,
        borderTopWidth: index === 0 ? 1 : 0,
        borderLeftWidth: 0,
        borderRightWidth: 0,
      }}>
      <InspectionCard inspection={item} index={index} onPress={onPress} />
    </View>
  );
}
