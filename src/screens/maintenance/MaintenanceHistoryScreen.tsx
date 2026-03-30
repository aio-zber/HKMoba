import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { fetchMaintenanceRequestsThunk } from '@/store/slices/maintenanceSlice';
import { MaintenanceRequest } from '@/types/domain.types';
import { MaintenanceStatus } from '@/types/enums';
import { formatRelative } from '@/utils/dateUtils';

export default function MaintenanceHistoryScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { requests, isLoading } = useSelector((state: RootState) => state.maintenance);

  useFocusEffect(useCallback(() => { dispatch(fetchMaintenanceRequestsThunk()); }, [dispatch]));

  const resolved = requests
    .filter(r => r.status === MaintenanceStatus.Resolved)
    .sort((a, b) =>
      new Date(b.resolvedAt ?? b.updatedAt).getTime() - new Date(a.resolvedAt ?? a.updatedAt).getTime(),
    );

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <FlatList
        data={resolved}
        keyExtractor={r => r.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={() => dispatch(fetchMaintenanceRequestsThunk())} tintColor="#0D9488" />
        }
        ListHeaderComponent={
          <View>
            <View className="px-5 pt-6 pb-4">
              <Text className="text-[24px] font-extrabold text-ink tracking-tight mb-1">Resolved Tasks</Text>
              <Text className="text-[13px] text-ink-sub">
                {resolved.length === 0 ? 'No resolved tasks yet.' : `${resolved.length} task${resolved.length > 1 ? 's' : ''} completed`}
              </Text>
            </View>

            {resolved.length > 0 && (
              <View className="px-5 mb-5">
                <View className="bg-white rounded-xl border border-border-light border-t-[3px] border-t-success flex-row items-center justify-between px-4 py-3 mb-4">
                  <Text className="text-[13px] text-ink-sub font-semibold">Total resolved</Text>
                  <Text className="text-[24px] font-extrabold text-success" style={{ fontVariant: ['tabular-nums'] }}>
                    {resolved.length}
                  </Text>
                </View>
                <View className="flex-row items-center gap-2">
                  <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">
                    Resolved · {resolved.length}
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
          <ResolvedRow item={item} index={index} total={resolved.length} />
        )}
        ListEmptyComponent={
          <View className="items-center py-20 px-8">
            <View className="w-16 h-16 rounded-2xl bg-teal-50 items-center justify-center mb-4">
              <Text className="text-3xl">✓</Text>
            </View>
            <Text className="text-[17px] font-bold text-ink mb-2">Nothing here yet</Text>
            <Text className="text-[13px] text-ink-muted text-center leading-5">
              Tasks you resolve will appear here for your records.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function ResolvedRow({ item, index, total }: { item: MaintenanceRequest; index: number; total: number }) {
  const [expanded, setExpanded] = useState(false);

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
        <View className="w-1 bg-success" />
        <View className="flex-1 px-3.5 py-3.5">
          <View className="flex-row justify-between items-start mb-1.5">
            <View className="flex-1 mr-3">
              <Text className="text-[16px] font-bold text-ink mb-0.5">
                Room {item.room?.roomNumber ?? item.roomId}
              </Text>
              <View className="bg-teal-50 border border-gold/20 self-start px-2 py-0.5 rounded-md">
                <Text className="text-[10px] font-bold text-gold">{item.category}</Text>
              </View>
            </View>
            <View className="flex-row items-center gap-2">
              <View className="bg-success/10 px-2 py-1 rounded-md">
                <Text className="text-[11px] font-bold text-success">Resolved</Text>
              </View>
              <Text className="text-[11px] text-ink-muted">{expanded ? '▲' : '▼'}</Text>
            </View>
          </View>

          {/* Escalation note if present */}
          {item.isEscalated && item.escalationNote && (
            <View className="bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mb-2">
              <Text className="text-[10px] font-bold text-amber-600 uppercase tracking-wide mb-0.5">Was Escalated</Text>
              <Text className="text-[12px] text-amber-800 leading-4">{item.escalationNote}</Text>
            </View>
          )}

          <Text
            className="text-[13px] text-ink-sub leading-5 mb-2"
            numberOfLines={expanded ? undefined : 2}>
            {item.description}
          </Text>

          <View className="flex-row justify-between pt-2 border-t border-divider">
            <Text className="text-[11px] text-ink-muted">Reported {formatRelative(item.createdAt)}</Text>
            {item.resolvedAt && (
              <Text className="text-[11px] text-success font-semibold">
                Resolved {formatRelative(item.resolvedAt)}
              </Text>
            )}
          </View>

          {expanded && (
            <View className="mt-3 pt-3 border-t border-divider">
              <View className="flex-row flex-wrap gap-x-6 gap-y-2">
                {item.reporter && <DetailItem label="Reported by" value={item.reporter.name} />}
                <DetailItem label="Request ID" value={`#${item.id.slice(-6).toUpperCase()}`} />
                <DetailItem label="Created" value={formatRelative(item.createdAt)} />
                {item.escalatedAt && (
                  <DetailItem label="Escalated" value={formatRelative(item.escalatedAt)} />
                )}
              </View>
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
