import React, { useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { fetchMyQueueThunk } from '@/store/slices/tasksSlice';
import OfflineBanner from '@/components/common/OfflineBanner';
import { useAuth } from '@/hooks/useAuth';
import { RoomType } from '@/types/enums';
import { formatElapsedSeconds } from '@/utils/dateUtils';
import { useTaskTimer } from '@/hooks/useTaskTimer';
import { getRoomTypeConfig } from '@/utils/roomUtils';
import { Task } from '@/types/domain.types';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RAStackParamList } from '@/navigation/types';

type Nav = NativeStackNavigationProp<RAStackParamList>;

export default function RADashboardScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<Nav>();
  const { user, signOut } = useAuth();
  const { myTasks, completedTasks, activeTask, activeTaskStartedAt, isLoadingQueue } = useSelector(
    (state: RootState) => state.tasks,
  );
  const elapsed = useTaskTimer(activeTaskStartedAt);

  useFocusEffect(useCallback(() => { dispatch(fetchMyQueueThunk()); }, [dispatch]));

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const avgSeconds = completedTasks.length > 0
    ? Math.round(completedTasks.reduce((s, t) => s + (t.durationSeconds ?? 0), 0) / completedTasks.length)
    : 0;

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <OfflineBanner />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl refreshing={isLoadingQueue} onRefresh={() => dispatch(fetchMyQueueThunk())} tintColor="#0D9488" />
        }>

        {/* ── Header ── */}
        <View className="flex-row justify-between items-start px-5 pt-6 pb-5">
          <View>
            <Text className="text-[12px] text-ink-sub mb-0.5">{greeting}</Text>
            <Text className="text-[24px] font-extrabold text-ink tracking-tight">
              {user?.name?.split(' ')[0] ?? 'Room Attendant'}
            </Text>
          </View>
          <View className="items-end gap-1.5">
            <View className="bg-navy px-2.5 py-1 rounded-lg">
              <Text className="text-[11px] text-gold font-bold tracking-[0.5px]">
                {user?.branch?.code ?? 'BRN'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => Alert.alert('Sign Out', 'Are you sure?', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Sign Out', style: 'destructive', onPress: signOut },
              ])}
              className="px-2.5 py-1 rounded-lg border border-border-ui bg-white">
              <Text className="text-[11px] text-ink-sub font-semibold">Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── Active Task Banner ── */}
        <View className="px-5 mb-5">
          {activeTask ? (
            <TouchableOpacity
              onPress={() => navigation.navigate('ActiveTask', { taskId: activeTask.id })}
              activeOpacity={0.85}
              className="rounded-xl overflow-hidden bg-navy">
              {/* Teal accent bar */}
              <View className="h-[3px] bg-gold" />
              <View className="px-4 py-4 flex-row items-center justify-between">
                <View className="flex-1">
                  <View className="flex-row items-center gap-1.5 mb-2">
                    <View className="w-1.5 h-1.5 rounded-full bg-gold" />
                    <Text className="text-[10px] text-gold font-bold tracking-[1.5px] uppercase">
                      Currently Cleaning
                    </Text>
                  </View>
                  <Text className="text-[22px] font-extrabold text-white tracking-tight">
                    Room {activeTask.room.roomNumber}
                  </Text>
                  <Text className="text-[12px] text-ink-muted mt-0.5">
                    Floor {activeTask.room.floor} · {getRoomTypeConfig(activeTask.room.type as RoomType).label}
                  </Text>
                </View>
                <View className="items-end gap-2">
                  <Text
                    className="text-[26px] font-extrabold text-gold"
                    style={{ fontVariant: ['tabular-nums'] }}>
                    {formatElapsedSeconds(elapsed)}
                  </Text>
                  <View className="bg-gold px-2.5 py-1 rounded-md">
                    <Text className="text-[11px] text-white font-bold">Resume →</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ) : (
            <View className="rounded-xl border border-gold/30 bg-teal-50 px-4 py-4">
              <Text className="text-[10px] text-gold font-bold tracking-[1.5px] uppercase mb-1">
                {myTasks.length > 0 ? 'Ready to Start' : 'All Done'}
              </Text>
              <Text className="text-[16px] font-bold text-ink mb-1">
                {myTasks.length > 0
                  ? `${myTasks.length} room${myTasks.length > 1 ? 's' : ''} in your queue`
                  : 'Nothing left to clean!'}
              </Text>
              <Text className="text-[13px] text-ink-sub">
                {myTasks.length > 0
                  ? 'Go to My Queue to start your next room.'
                  : completedTasks.length > 0
                    ? `You've completed ${completedTasks.length} room${completedTasks.length > 1 ? 's' : ''} today. Great work!`
                    : 'Check back later for new assignments.'}
              </Text>
            </View>
          )}
        </View>

        {/* ── KPI Strip ── */}
        <View className="flex-row px-5 gap-2.5 mb-6">
          <KPICard value={myTasks.length} label="In Queue" accentClass="border-t-info" />
          <KPICard value={completedTasks.length} label="Completed" accentClass="border-t-success" />
          <KPICard
            value={avgSeconds > 0 ? `${Math.round(avgSeconds / 60)}m` : '—'}
            label="Avg Time"
            accentClass="border-t-gold"
          />
        </View>

        {/* ── Up Next ── */}
        {myTasks.length > 0 && (
          <View className="px-5">
            <SectionLabel label="Up Next" count={myTasks.length} />
            <View className="bg-white rounded-xl border border-border-light overflow-hidden">
              {myTasks.slice(0, 4).map((task, i) => (
                <View key={task.id}>
                  {i > 0 && <View className="h-px bg-divider" style={{ marginLeft: 54 }} />}
                  <UpNextRow task={task} position={i + 1} />
                </View>
              ))}
            </View>
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

function KPICard({ value, label, accentClass }: { value: number | string; label: string; accentClass: string }) {
  return (
    <View className={`flex-1 bg-white rounded-xl border border-border-light border-t-[3px] ${accentClass} py-3 px-2.5 items-center`}>
      <Text className="text-[26px] font-extrabold text-ink leading-none mb-1" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      <Text className="text-[10px] text-ink-sub font-semibold text-center tracking-[0.3px]">{label}</Text>
    </View>
  );
}

function SectionLabel({ label, count }: { label: string; count?: number }) {
  return (
    <View className="flex-row items-center gap-2 mb-2.5">
      <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">
        {label}{count !== undefined ? ` · ${count}` : ''}
      </Text>
      <View className="flex-1 h-px bg-divider" />
    </View>
  );
}

function UpNextRow({ task, position }: { task: Task; position: number }) {
  const typeConfig = getRoomTypeConfig(task.room.type as RoomType);
  return (
    <View className="flex-row items-stretch">
      <View style={{ width: 4, backgroundColor: typeConfig.color }} />
      <View className="flex-1 flex-row items-center px-3.5 py-3 gap-2.5">
        <View
          className="w-7 h-7 rounded-lg justify-center items-center"
          style={{ backgroundColor: typeConfig.bgColor }}>
          <Text className="text-[12px] font-bold" style={{ color: typeConfig.color }}>{position}</Text>
        </View>
        <View className="flex-1">
          <Text className="text-[14px] font-bold text-ink">Room {task.room.roomNumber}</Text>
          <Text className="text-[12px] text-ink-sub">Floor {task.room.floor}</Text>
        </View>
        <View className="px-1.5 py-0.5 rounded-md" style={{ backgroundColor: typeConfig.bgColor }}>
          <Text className="text-[10px] font-bold" style={{ color: typeConfig.color }}>{typeConfig.shortLabel}</Text>
        </View>
        <Text className="text-ink-muted text-base">›</Text>
      </View>
    </View>
  );
}
