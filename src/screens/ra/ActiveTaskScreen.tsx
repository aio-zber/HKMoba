import React from 'react';
import { View, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { finishTaskThunk, optimisticFinishTask } from '@/store/slices/tasksSlice';
import { enqueue } from '@/store/slices/offlineSlice';
import { RAStackParamList } from '@/navigation/types';
import TimerDisplay from '@/components/common/TimerDisplay';
import OfflineBanner from '@/components/common/OfflineBanner';
import Button from '@/components/common/Button';
import RoomStatusBadge from '@/components/room/RoomStatusBadge';
import { useTaskTimer } from '@/hooks/useTaskTimer';
import { getRoomTypeConfig } from '@/utils/roomUtils';
import { RoomStatus, RoomType } from '@/types/enums';
import { ENDPOINTS } from '@/api/endpoints';
import { Config } from '@/constants/config';

type Route = RouteProp<RAStackParamList, 'ActiveTask'>;

export default function ActiveTaskScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const { activeTask, activeTaskStartedAt, isUpdating } = useSelector((state: RootState) => state.tasks);
  const isOnline = useSelector((state: RootState) => state.offline.isOnline);
  const elapsed = useTaskTimer(activeTaskStartedAt);
  const isOvertime = elapsed > Config.CLEANING_OVERTIME_THRESHOLD_MINUTES * 60;

  const task = activeTask;

  if (!task) {
    return (
      <SafeAreaView className="flex-1 bg-cream">
        <View className="flex-1 justify-center items-center gap-4">
          <Text className="text-base text-ink-sub">No active task found.</Text>
          <Button label="Go Back" onPress={() => navigation.goBack()} variant="ghost" />
        </View>
      </SafeAreaView>
    );
  }

  const typeConfig = getRoomTypeConfig(task.room.type as RoomType);

  async function handleFinish() {
    Alert.alert(
      'Finish Cleaning?',
      `Mark Room ${task!.room.roomNumber} as complete?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Finish',
          onPress: async () => {
            if (!isOnline) {
              dispatch(optimisticFinishTask());
              dispatch(enqueue({
                id: `finish-${task!.id}-${Date.now()}`,
                type: 'FINISH_TASK',
                payload: { task_id: task!.id },
                endpoint: ENDPOINTS.TASKS.FINISH(task!.id),
                method: 'POST',
                timestamp: Date.now(),
                retryCount: 0,
              }));
              navigation.goBack();
              return;
            }
            const result = await dispatch(finishTaskThunk(task!.id));
            if (finishTaskThunk.fulfilled.match(result)) navigation.goBack();
          },
        },
      ]
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0F172A' }}>
      <OfflineBanner />

      {/* Dark hero — room info */}
      <SafeAreaView edges={['top', 'left', 'right']} style={{ backgroundColor: '#0F172A' }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28 }}>
          {/* Nav row */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <Button label="← Back" onPress={() => navigation.goBack()} variant="ghost" size="sm" />
            {isOvertime && (
              <View style={{ backgroundColor: '#FEF2F2', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 }}>
                <Text style={{ fontSize: 11, color: '#EF4444', fontWeight: '700', letterSpacing: 1 }}>OVERTIME</Text>
              </View>
            )}
          </View>

          {/* Room type badge */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <View style={{ backgroundColor: typeConfig.bgColor, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
              <Text style={{ fontSize: 11, fontWeight: '700', color: typeConfig.color, letterSpacing: 0.5 }}>
                {typeConfig.shortLabel}
              </Text>
            </View>
            <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600', letterSpacing: 1.5, textTransform: 'uppercase' }}>
              Cleaning in Progress
            </Text>
          </View>

          {/* Room number */}
          <Text style={{ fontSize: 56, fontWeight: '800', color: '#FFFFFF', letterSpacing: -1, lineHeight: 60, marginBottom: 4 }}>
            Room {task.room.roomNumber}
          </Text>
          <Text style={{ fontSize: 15, color: '#94A3B8', marginBottom: 16 }}>
            Floor {task.room.floor} · {typeConfig.label}
          </Text>
          <RoomStatusBadge status={RoomStatus.Cleaning} />

          {task.room.notes ? (
            <View style={{ marginTop: 16, backgroundColor: 'rgba(13,148,136,0.12)', borderRadius: 12, padding: 12 }}>
              <Text style={{ fontSize: 11, color: '#0D9488', fontWeight: '600', marginBottom: 4 }}>NOTE</Text>
              <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)' }}>{task.room.notes}</Text>
            </View>
          ) : null}
        </View>
      </SafeAreaView>

      {/* Light bottom — timer + actions */}
      <View style={{
        flex: 1, backgroundColor: '#F8FAFC',
        borderTopLeftRadius: 28, borderTopRightRadius: 28,
      }}>
        <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
          <View style={{ flex: 1, paddingHorizontal: 20, paddingTop: 32 }}>

            {/* Timer */}
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontSize: 11, color: '#64748B', fontWeight: '600', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 12 }}>
                Elapsed Time
              </Text>
              <TimerDisplay elapsedSeconds={elapsed} />
              {isOvertime && (
                <View style={{ marginTop: 16, backgroundColor: '#FEF2F2', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 8 }}>
                  <Text style={{ fontSize: 13, color: '#EF4444', textAlign: 'center' }}>
                    Exceeded {Config.CLEANING_OVERTIME_THRESHOLD_MINUTES}-min recommended threshold
                  </Text>
                </View>
              )}
            </View>

            {/* Actions */}
            <View style={{ paddingBottom: 12, gap: 10 }}>
              {!isOnline && (
                <View style={{ backgroundColor: '#FFFBEB', borderRadius: 12, padding: 12, marginBottom: 4 }}>
                  <Text style={{ fontSize: 12, color: '#F59E0B', textAlign: 'center', fontWeight: '500' }}>
                    Offline — will sync on reconnect
                  </Text>
                </View>
              )}
              <Button
                label="Mark as Complete"
                onPress={handleFinish}
                variant="primary"
                size="lg"
                fullWidth
                loading={isUpdating}
              />
              <Button
                label="Report a Defect"
                onPress={() => (navigation as any).navigate('DefectReport', { roomId: task!.room.id, taskId: task!.id })}
                variant="ghost"
                size="sm"
                fullWidth
              />
            </View>
          </View>
        </SafeAreaView>
      </View>
    </View>
  );
}
