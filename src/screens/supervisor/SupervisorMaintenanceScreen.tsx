import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { fetchAllMaintenanceThunk } from '@/store/slices/maintenanceSlice';
import { MaintenanceRequest } from '@/types/domain.types';
import { MaintenanceStatus } from '@/types/enums';
import { formatRelative } from '@/utils/dateUtils';

type FilterKey = 'all' | MaintenanceStatus;

const STATUS_CONFIG: Record<MaintenanceStatus, { label: string; color: string; bgColor: string }> = {
  [MaintenanceStatus.Received]:   { label: 'Received',    color: '#3B82F6', bgColor: '#EFF6FF' },
  [MaintenanceStatus.InProgress]: { label: 'In Progress', color: '#F59E0B', bgColor: '#FFFBEB' },
  [MaintenanceStatus.Resolved]:   { label: 'Resolved',    color: '#10B981', bgColor: '#ECFDF5' },
};

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all',                          label: 'All' },
  { key: MaintenanceStatus.Received,     label: 'Received' },
  { key: MaintenanceStatus.InProgress,   label: 'In Progress' },
  { key: MaintenanceStatus.Resolved,     label: 'Resolved' },
];

export default function SupervisorMaintenanceScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { allRequests, isLoadingAll } = useSelector((state: RootState) => state.maintenance);
  const [filter, setFilter] = useState<FilterKey>('all');

  useFocusEffect(useCallback(() => { dispatch(fetchAllMaintenanceThunk()); }, [dispatch]));

  const filtered = filter === 'all'
    ? allRequests
    : allRequests.filter(r => r.status === filter);

  const counts: Record<FilterKey, number> = {
    all:                              allRequests.length,
    [MaintenanceStatus.Received]:     allRequests.filter(r => r.status === MaintenanceStatus.Received).length,
    [MaintenanceStatus.InProgress]:   allRequests.filter(r => r.status === MaintenanceStatus.InProgress).length,
    [MaintenanceStatus.Resolved]:     allRequests.filter(r => r.status === MaintenanceStatus.Resolved).length,
  };

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <FlatList
        data={filtered}
        keyExtractor={r => r.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl refreshing={isLoadingAll} onRefresh={() => dispatch(fetchAllMaintenanceThunk())} tintColor="#0D9488" />
        }
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View className="px-5 pt-6 pb-4">
              <View className="flex-row items-center gap-2.5 mb-1">
                <Text className="text-[24px] font-extrabold text-ink tracking-tight">Maintenance</Text>
                {allRequests.length > 0 && (
                  <View className="bg-navy px-2 py-0.5 rounded-md">
                    <Text className="text-[12px] text-white font-bold">{allRequests.length}</Text>
                  </View>
                )}
              </View>
              <Text className="text-[13px] text-ink-sub">
                {allRequests.length === 0 ? 'No maintenance requests.' : `${allRequests.length} total requests across all rooms`}
              </Text>
            </View>

            {/* Filter chips */}
            <View className="flex-row flex-wrap px-5 gap-1.5 mb-4">
              {FILTERS.map(f => {
                const isActive = filter === f.key;
                const count = counts[f.key];
                const statusColor = f.key !== 'all' ? STATUS_CONFIG[f.key as MaintenanceStatus].color : '#0F172A';
                return (
                  <TouchableOpacity
                    key={f.key}
                    onPress={() => setFilter(f.key)}
                    activeOpacity={0.7}
                    className="flex-row items-center gap-1.5 py-1.5 px-3 rounded-lg border"
                    style={{
                      backgroundColor: isActive ? statusColor : '#FFFFFF',
                      borderColor: isActive ? statusColor : '#E2E8F0',
                    }}>
                    {!isActive && f.key !== 'all' && (
                      <View className="w-2 h-2 rounded-full" style={{ backgroundColor: statusColor }} />
                    )}
                    <Text
                      className="text-[12px] font-bold"
                      style={{ color: isActive ? '#FFFFFF' : '#334155' }}>
                      {f.label}
                    </Text>
                    {count > 0 && (
                      <View
                        className="rounded-md px-1.5 py-0"
                        style={{ backgroundColor: isActive ? 'rgba(255,255,255,0.22)' : '#F1F5F9' }}>
                        <Text
                          className="text-[10px] font-bold"
                          style={{ color: isActive ? '#FFFFFF' : '#64748B' }}>
                          {count}
                        </Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Section label */}
            {filtered.length > 0 && (
              <View className="px-5 mb-2">
                <View className="flex-row items-center gap-2">
                  <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">
                    {filter === 'all' ? 'All Requests' : STATUS_CONFIG[filter as MaintenanceStatus].label} · {filtered.length}
                  </Text>
                  <View className="flex-1 h-px bg-divider" />
                </View>
              </View>
            )}
          </View>
        }
        ItemSeparatorComponent={() => (
          <View className="h-px bg-divider" style={{ marginLeft: 20 + 4 + 14 }} />
        )}
        renderItem={({ item, index }) => (
          <MaintRow item={item} index={index} total={filtered.length} />
        )}
        ListEmptyComponent={
          <View className="items-center py-20 px-8">
            <View className="w-16 h-16 rounded-2xl bg-teal-50 items-center justify-center mb-4">
              <Text className="text-3xl">🔧</Text>
            </View>
            <Text className="text-[17px] font-bold text-ink mb-2">No requests</Text>
            <Text className="text-[13px] text-ink-muted text-center leading-5">
              {filter === 'all'
                ? 'No maintenance requests have been submitted yet.'
                : `No ${STATUS_CONFIG[filter as MaintenanceStatus]?.label.toLowerCase()} requests.`}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function MaintRow({ item, index, total }: { item: MaintenanceRequest; index: number; total: number }) {
  const config = STATUS_CONFIG[item.status];
  return (
    <View
      className="mx-5 bg-white overflow-hidden"
      style={{
        borderTopLeftRadius: index === 0 ? 12 : 0,
        borderTopRightRadius: index === 0 ? 12 : 0,
        borderBottomLeftRadius: index === total - 1 ? 12 : 0,
        borderBottomRightRadius: index === total - 1 ? 12 : 0,
        borderWidth: 1,
        borderColor: item.isEscalated ? '#FDE68A' : '#F1F5F9',
        borderBottomWidth: index === total - 1 ? 1 : 0,
        borderTopWidth: index === 0 ? 1 : 0,
        borderLeftWidth: 0,
        borderRightWidth: 0,
      }}>
      <View className="flex-row items-stretch">
        <View style={{ width: 4, backgroundColor: item.isEscalated ? '#D97706' : config.color }} />
        <View className="flex-1 px-3.5 py-3.5">
          {/* Top row */}
          <View className="flex-row justify-between items-start mb-1.5">
            <View className="flex-1 mr-3">
              <View className="flex-row items-center gap-2 mb-0.5">
                <Text className="text-[16px] font-bold text-ink">
                  Room {item.room?.roomNumber ?? item.roomId}
                </Text>
                {item.isEscalated && (
                  <View className="bg-amber-100 px-1.5 py-0.5 rounded-md">
                    <Text className="text-[9px] font-bold text-amber-700">⚠ ESCALATED</Text>
                  </View>
                )}
              </View>
              <View className="flex-row items-center gap-1.5 flex-wrap">
                <View className="bg-teal-50 border border-gold/20 px-2 py-0.5 rounded-md">
                  <Text className="text-[10px] font-bold text-gold">{item.category}</Text>
                </View>
                {item.reporter && (
                  <Text className="text-[11px] text-ink-muted">by {item.reporter.name}</Text>
                )}
              </View>
            </View>
            <View className="px-2 py-1 rounded-md" style={{ backgroundColor: config.bgColor }}>
              <Text className="text-[11px] font-bold" style={{ color: config.color }}>{config.label}</Text>
            </View>
          </View>

          {/* Escalation note */}
          {item.isEscalated && item.escalationNote && (
            <View className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-2">
              <Text className="text-[10px] font-bold text-amber-600 uppercase tracking-wide mb-0.5">Escalation Note</Text>
              <Text className="text-[12px] text-amber-800 leading-4" numberOfLines={2}>{item.escalationNote}</Text>
            </View>
          )}

          {/* Description */}
          <Text className="text-[13px] text-ink-sub leading-5 mb-2" numberOfLines={2}>
            {item.description}
          </Text>

          {/* Footer row */}
          <View className="flex-row justify-between pt-2 border-t border-divider">
            <Text className="text-[11px] text-ink-muted">
              Reported {formatRelative(item.createdAt)}
            </Text>
            {item.assignedUser && (
              <Text className="text-[11px] text-ink-sub font-semibold">
                → {item.assignedUser.name}
              </Text>
            )}
          </View>
        </View>
      </View>
    </View>
  );
}
