import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { fetchCompletedTasksThunk } from '@/store/slices/tasksSlice';
import { Task, MaintenanceRequest } from '@/types/domain.types';
import { RoomType, TaskStatus, MaintenanceStatus } from '@/types/enums';
import { formatElapsedSeconds, formatRelative } from '@/utils/dateUtils';
import { getRoomTypeConfig } from '@/utils/roomUtils';

export default function TaskHistoryScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { completedTasks } = useSelector((state: RootState) => state.tasks);
  const maintenanceRequests = useSelector((state: RootState) => state.maintenance.allRequests);
  const [refreshing, setRefreshing] = React.useState(false);

  useFocusEffect(useCallback(() => { dispatch(fetchCompletedTasksThunk()); }, [dispatch]));

  async function handleRefresh() {
    setRefreshing(true);
    await dispatch(fetchCompletedTasksThunk());
    setRefreshing(false);
  }

  const doneTasks = completedTasks.filter(t => t.status !== TaskStatus.Cancelled);
  const totalSeconds = doneTasks.reduce((s, t) => s + (t.durationSeconds ?? 0), 0);
  const avgSeconds = doneTasks.length > 0 ? Math.round(totalSeconds / doneTasks.length) : 0;

  return (
    <SafeAreaView className="flex-1 bg-cream">
      {/* Header */}
      <View className="px-5 pt-6 pb-4">
        <Text className="text-[24px] font-extrabold text-ink tracking-tight mb-1">History</Text>
        <Text className="text-[13px] text-ink-sub">{doneTasks.length} rooms cleaned{completedTasks.length - doneTasks.length > 0 ? ` · ${completedTasks.length - doneTasks.length} OOO filed` : ''}</Text>
      </View>

      <FlatList
        data={completedTasks}
        keyExtractor={t => t.id}
        contentContainerStyle={{ paddingBottom: 24 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#0D9488" />
        }
        ListHeaderComponent={
          completedTasks.length > 0 ? (
            <View className="px-5 mb-4">
              {/* KPI strip */}
              <View className="flex-row gap-2.5 mb-5">
                <View className="flex-1 bg-white rounded-xl border border-border-light border-t-[3px] border-t-gold py-3 px-3 items-center">
                  <Text className="text-[24px] font-extrabold text-ink" style={{ fontVariant: ['tabular-nums'] }}>
                    {doneTasks.length}
                  </Text>
                  <Text className="text-[10px] text-ink-sub font-semibold tracking-[0.3px]">Cleaned</Text>
                </View>
                <View className="flex-1 bg-white rounded-xl border border-border-light border-t-[3px] border-t-success py-3 px-3 items-center">
                  <Text className="text-[24px] font-extrabold text-gold" style={{ fontVariant: ['tabular-nums'] }}>
                    {formatElapsedSeconds(avgSeconds)}
                  </Text>
                  <Text className="text-[10px] text-ink-sub font-semibold tracking-[0.3px]">Avg Time</Text>
                </View>
                <View className="flex-1 bg-white rounded-xl border border-border-light border-t-[3px] border-t-info py-3 px-3 items-center">
                  <Text className="text-[24px] font-extrabold text-ink" style={{ fontVariant: ['tabular-nums'] }}>
                    {`${Math.floor(totalSeconds / 3600)}h${Math.floor((totalSeconds % 3600) / 60)}m`}
                  </Text>
                  <Text className="text-[10px] text-ink-sub font-semibold tracking-[0.3px]">Total Time</Text>
                </View>
              </View>
              {/* Section label */}
              <View className="flex-row items-center gap-2">
                <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">
                  All Entries · {completedTasks.length}
                </Text>
                <View className="flex-1 h-px bg-divider" />
              </View>
            </View>
          ) : null
        }
        ItemSeparatorComponent={() => (
          <View className="h-px bg-divider" style={{ marginLeft: 20 + 4 + 14 }} />
        )}
        renderItem={({ item, index }) => (
          <HistoryRow item={item} index={index} total={completedTasks.length} maintenanceRequests={maintenanceRequests} />
        )}
        ListEmptyComponent={
          <View className="items-center py-20 px-8">
            <View className="w-16 h-16 rounded-2xl bg-teal-50 items-center justify-center mb-4">
              <Text className="text-3xl">◷</Text>
            </View>
            <Text className="text-[17px] font-bold text-ink mb-2">No history yet</Text>
            <Text className="text-[13px] text-ink-muted text-center leading-5">
              Rooms you complete will appear here.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function HistoryRow({ item, index, total, maintenanceRequests }: {
  item: Task;
  index: number;
  total: number;
  maintenanceRequests: MaintenanceRequest[];
}) {
  const [expanded, setExpanded] = useState(false);
  const typeConfig = getRoomTypeConfig(item.room.type as RoomType);
  const isCancelled = item.status === TaskStatus.Cancelled;
  const accentColor = isCancelled ? '#8B5CF6' : '#F59E0B';

  // Find the maintenance request linked to this task (filed when RA chose "cannot clean")
  const linkedDefect = isCancelled
    ? maintenanceRequests.find(r => r.taskId === item.id && r.blockedCleaning)
    : null;
  const defectFixed = linkedDefect?.status === MaintenanceStatus.Resolved;
  const defectInProgress = linkedDefect?.status === MaintenanceStatus.InProgress;
  const defectPending = linkedDefect?.status === MaintenanceStatus.Received;

  return (
    <TouchableOpacity
      onPress={() => setExpanded(e => !e)}
      activeOpacity={0.75}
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
      <View className="flex-row items-stretch">
        <View style={{ width: 4, backgroundColor: accentColor }} />
        <View className="flex-1 px-3.5 py-3.5">
          {/* Top row */}
          <View className="flex-row justify-between items-start">
            <View>
              <View className="flex-row items-center gap-1.5 mb-0.5">
                <Text className="text-[16px] font-bold text-ink">Room {item.room.roomNumber}</Text>
                <View className="px-1.5 py-0.5 rounded-md" style={{ backgroundColor: typeConfig.bgColor }}>
                  <Text className="text-[10px] font-bold" style={{ color: typeConfig.color }}>
                    {typeConfig.shortLabel}
                  </Text>
                </View>
              </View>
              <Text className="text-[12px] text-ink-sub">Floor {item.room.floor} · {typeConfig.label}</Text>
            </View>
            <View className="flex-row items-center gap-2">
              {isCancelled ? (
                <View className="px-2 py-1 rounded-md" style={{ backgroundColor: '#F3F4F6' }}>
                  <Text className="text-[11px] font-bold" style={{ color: '#8B5CF6' }}>OOO Filed</Text>
                </View>
              ) : (
                <View className="bg-success/10 px-2 py-1 rounded-md">
                  <Text className="text-[11px] font-bold text-success">Done</Text>
                </View>
              )}
              <Text className="text-[12px] text-ink-muted">{expanded ? '▲' : '▼'}</Text>
            </View>
          </View>

          {/* OOO + maintenance status callout */}
          {isCancelled && (
            <View
              className="mt-2 rounded-lg px-3 py-2"
              style={{
                backgroundColor: defectFixed ? '#ECFDF5' : defectInProgress ? '#FFFBEB' : '#F5F3FF',
                borderWidth: 1,
                borderColor: defectFixed ? '#A7F3D0' : defectInProgress ? '#FDE68A' : '#DDD6FE',
              }}>
              {defectFixed ? (
                <>
                  <Text className="text-[11px] font-bold text-success">✓ Maintenance resolved — room back in service</Text>
                  {linkedDefect?.resolvedAt && (
                    <Text className="text-[10px] text-success mt-0.5">Fixed {formatRelative(linkedDefect.resolvedAt)}</Text>
                  )}
                </>
              ) : defectInProgress ? (
                <Text className="text-[11px] font-bold text-amber-600">⚙ Maintenance in progress</Text>
              ) : defectPending ? (
                <Text className="text-[11px] font-bold text-purple-600">⏳ Awaiting maintenance — room Out of Order</Text>
              ) : (
                <Text className="text-[11px] font-bold text-purple-600">Defect prevented cleaning — room marked Out of Order</Text>
              )}
            </View>
          )}

          {/* Collapsed summary */}
          {!expanded && (
            <View className="flex-row gap-5 mt-3 pt-3 border-t border-divider">
              {item.durationSeconds !== undefined && (
                <View>
                  <Text className="text-[10px] text-ink-muted uppercase tracking-wide mb-0.5">Duration</Text>
                  <Text className="text-[14px] font-bold text-ink" style={{ fontVariant: ['tabular-nums'] }}>
                    {formatElapsedSeconds(item.durationSeconds)}
                  </Text>
                </View>
              )}
              {item.finishedAt && (
                <View>
                  <Text className="text-[10px] text-ink-muted uppercase tracking-wide mb-0.5">Finished</Text>
                  <Text className="text-[14px] font-semibold text-ink">{formatRelative(item.finishedAt)}</Text>
                </View>
              )}
            </View>
          )}

          {/* Expanded detail */}
          {expanded && (
            <View className="mt-3 pt-3 border-t border-divider gap-3">
              <View className="flex-row flex-wrap gap-x-6 gap-y-2">
                {item.durationSeconds !== undefined && (
                  <DetailItem label="Duration" value={formatElapsedSeconds(item.durationSeconds)} />
                )}
                {item.startedAt && (
                  <DetailItem label="Started" value={formatRelative(item.startedAt)} />
                )}
                {item.finishedAt && (
                  <DetailItem label="Finished" value={formatRelative(item.finishedAt)} />
                )}
                <DetailItem label="Room Type" value={typeConfig.label} />
                <DetailItem label="Floor" value={`Floor ${item.room.floor}`} />
                <DetailItem label="Task ID" value={`#${item.id.slice(-6).toUpperCase()}`} />
              </View>
              {item.room.notes ? (
                <View className="bg-teal-50 border border-teal-100 rounded-lg px-3 py-2.5">
                  <Text className="text-[10px] font-bold text-teal-600 uppercase tracking-wide mb-0.5">Room Note</Text>
                  <Text className="text-[13px] text-teal-800 leading-5">{item.room.notes}</Text>
                </View>
              ) : null}
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text className="text-[10px] text-ink-muted uppercase tracking-wide mb-0.5">{label}</Text>
      <Text className="text-[13px] font-semibold text-ink">{value}</Text>
    </View>
  );
}
