import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { fetchMyQueueThunk, startTaskThunk, optimisticStartTask } from '@/store/slices/tasksSlice';
import { enqueue } from '@/store/slices/offlineSlice';
import { RAStackParamList } from '@/navigation/types';
import { Task } from '@/types/domain.types';
import OfflineBanner from '@/components/common/OfflineBanner';
import RoomQueueItem from '@/components/room/RoomQueueItem';
import TaskStartConfirmModal from '@/components/task/TaskStartConfirmModal';
import { sortTasksByPriority } from '@/utils/roomUtils';
import { ENDPOINTS } from '@/api/endpoints';

type Nav = NativeStackNavigationProp<RAStackParamList>;

export default function TaskQueueScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<Nav>();
  const { myTasks, activeTask, isLoadingQueue, isUpdating } = useSelector((state: RootState) => state.tasks);
  const isOnline = useSelector((state: RootState) => state.offline.isOnline);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useFocusEffect(useCallback(() => { dispatch(fetchMyQueueThunk()); }, [dispatch]));

  const sorted = sortTasksByPriority(myTasks);

  async function handleStartTask() {
    if (!selectedTask) return;
    if (!isOnline) {
      const startedAt = new Date().toISOString();
      dispatch(optimisticStartTask({ task: selectedTask, startedAt }));
      dispatch(enqueue({
        id: `start-${selectedTask.id}-${Date.now()}`,
        type: 'START_TASK',
        payload: { task_id: selectedTask.id },
        endpoint: ENDPOINTS.TASKS.START(selectedTask.id),
        method: 'POST',
        timestamp: Date.now(),
        retryCount: 0,
      }));
      setSelectedTask(null);
      navigation.navigate('ActiveTask', { taskId: selectedTask.id });
      return;
    }
    const result = await dispatch(startTaskThunk(selectedTask.id));
    setSelectedTask(null);
    if (startTaskThunk.fulfilled.match(result)) {
      navigation.navigate('ActiveTask', { taskId: result.payload.id });
    }
  }

  function handleTaskPress(task: Task) {
    if (activeTask) { navigation.navigate('ActiveTask', { taskId: activeTask.id }); return; }
    setSelectedTask(task);
  }

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <OfflineBanner />

      {/* Header */}
      <View className="px-5 pt-6 pb-4">
        <View className="flex-row items-center gap-2.5 mb-1">
          <Text className="text-[24px] font-extrabold text-ink tracking-tight">My Queue</Text>
          {myTasks.length > 0 && (
            <View className="bg-navy px-2 py-0.5 rounded-md">
              <Text className="text-[12px] text-white font-bold">{myTasks.length}</Text>
            </View>
          )}
        </View>
        <Text className="text-[13px] text-ink-sub">
          {myTasks.length === 0
            ? 'No rooms assigned right now.'
            : `${myTasks.length} room${myTasks.length > 1 ? 's' : ''} to clean today`}
        </Text>
      </View>

      <FlatList
        data={sorted}
        keyExtractor={t => t.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl refreshing={isLoadingQueue} onRefresh={() => dispatch(fetchMyQueueThunk())} tintColor="#0D9488" />
        }
        /* Active task banner */
        ListHeaderComponent={
          <View className="px-5 mb-3">
            {activeTask && (
              <TouchableOpacity
                onPress={() => navigation.navigate('ActiveTask', { taskId: activeTask.id })}
                activeOpacity={0.8}
                className="rounded-xl overflow-hidden bg-navy mb-3">
                <View className="h-[3px] bg-gold" />
                <View className="px-4 py-3.5 flex-row items-center justify-between">
                  <View>
                    <View className="flex-row items-center gap-1.5 mb-1">
                      <View className="w-1.5 h-1.5 rounded-full bg-gold" />
                      <Text className="text-[10px] text-gold font-bold tracking-[1.5px] uppercase">Active Task</Text>
                    </View>
                    <Text className="text-white text-[16px] font-bold">
                      Room {activeTask.room.roomNumber} — tap to resume
                    </Text>
                  </View>
                  <Text className="text-gold text-xl">›</Text>
                </View>
              </TouchableOpacity>
            )}
            {/* Section label */}
            {sorted.length > 0 && (
              <View className="flex-row items-center gap-2 mb-2">
                <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">
                  Assigned · {sorted.length}
                </Text>
                <View className="flex-1 h-px bg-divider" />
              </View>
            )}
          </View>
        }
        /* Grouped card wrapper via separator + padding trick */
        ItemSeparatorComponent={() => (
          <View className="h-px bg-divider mx-5" style={{ marginLeft: 20 + 4 + 14 + 32 + 12 }} />
        )}
        renderItem={({ item, index }) => (
          <View className="mx-5 bg-white overflow-hidden"
            style={{
              borderTopLeftRadius: index === 0 ? 12 : 0,
              borderTopRightRadius: index === 0 ? 12 : 0,
              borderBottomLeftRadius: index === sorted.length - 1 ? 12 : 0,
              borderBottomRightRadius: index === sorted.length - 1 ? 12 : 0,
              borderWidth: 1,
              borderColor: '#F1F5F9',
              borderBottomWidth: index === sorted.length - 1 ? 1 : 0,
              borderTopWidth: index === 0 ? 1 : 0,
              borderLeftWidth: 0,
              borderRightWidth: 0,
            }}>
            <RoomQueueItem task={item} position={index + 1} onPress={() => handleTaskPress(item)} />
          </View>
        )}
        ListEmptyComponent={
          <View className="items-center py-20 px-8">
            <View className="w-16 h-16 rounded-2xl bg-teal-50 items-center justify-center mb-4">
              <Text className="text-3xl">✓</Text>
            </View>
            <Text className="text-[17px] font-bold text-ink mb-2">Queue is empty</Text>
            <Text className="text-[13px] text-ink-muted text-center leading-5">
              {activeTask ? 'Finish your current task first.' : 'No tasks assigned. Check back soon.'}
            </Text>
          </View>
        }
      />

      <TaskStartConfirmModal
        task={selectedTask}
        visible={!!selectedTask}
        onConfirm={handleStartTask}
        onCancel={() => setSelectedTask(null)}
        isLoading={isUpdating}
      />
    </SafeAreaView>
  );
}
