import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { fetchCompletedInspectionsThunk } from '@/store/slices/inspectionSlice';
import { fetchAllMaintenanceThunk } from '@/store/slices/maintenanceSlice';
import { Inspection, MaintenanceRequest } from '@/types/domain.types';
import { InspectionDecision, MaintenanceStatus } from '@/types/enums';
import { formatRelative } from '@/utils/dateUtils';

type Segment = 'inspections' | 'maintenance';

export default function SupervisorHistoryScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const [segment, setSegment] = useState<Segment>('inspections');

  const { completedInspections, isLoadingHistory } = useSelector((state: RootState) => state.inspection);
  const { allRequests, isLoadingAll } = useSelector((state: RootState) => state.maintenance);

  const resolvedMaintenance = allRequests.filter(r => r.status === MaintenanceStatus.Resolved);

  useFocusEffect(useCallback(() => {
    dispatch(fetchCompletedInspectionsThunk());
    dispatch(fetchAllMaintenanceThunk());
  }, [dispatch]));

  const isLoading = segment === 'inspections' ? isLoadingHistory : isLoadingAll;

  function handleRefresh() {
    if (segment === 'inspections') dispatch(fetchCompletedInspectionsThunk());
    else dispatch(fetchAllMaintenanceThunk());
  }

  const approvedCount = completedInspections.filter(i => i.decision === InspectionDecision.Approved).length;
  const rejectedCount = completedInspections.filter(i => i.decision === InspectionDecision.Rejected).length;

  return (
    <SafeAreaView className="flex-1 bg-cream">
      {/* Header */}
      <View className="px-5 pt-6 pb-3">
        <Text className="text-[24px] font-extrabold text-ink tracking-tight mb-4">History</Text>

        {/* Segmented control */}
        <View className="flex-row bg-white rounded-xl border border-border-light p-1 gap-1">
          <SegmentButton
            label="Inspections"
            count={completedInspections.length}
            active={segment === 'inspections'}
            onPress={() => setSegment('inspections')}
          />
          <SegmentButton
            label="Maintenance"
            count={resolvedMaintenance.length}
            active={segment === 'maintenance'}
            onPress={() => setSegment('maintenance')}
          />
        </View>
      </View>

      {segment === 'inspections' ? (
        <FlatList
          key="inspections"
          data={completedInspections}
          keyExtractor={i => i.id}
          contentContainerStyle={{ paddingBottom: 32 }}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} tintColor="#0D9488" />
          }
          ListHeaderComponent={
            completedInspections.length > 0 ? (
              <View className="px-5 pt-3 mb-4">
                <View className="flex-row gap-2.5 mb-4">
                  <View className="flex-1 bg-white rounded-xl border border-border-light border-t-[3px] border-t-success py-3 px-2 items-center">
                    <Text className="text-[22px] font-extrabold text-success" style={{ fontVariant: ['tabular-nums'] }}>{approvedCount}</Text>
                    <Text className="text-[10px] text-ink-sub font-semibold">Approved</Text>
                  </View>
                  <View className="flex-1 bg-white rounded-xl border border-border-light border-t-[3px] border-t-danger py-3 px-2 items-center">
                    <Text className="text-[22px] font-extrabold text-danger" style={{ fontVariant: ['tabular-nums'] }}>{rejectedCount}</Text>
                    <Text className="text-[10px] text-ink-sub font-semibold">Rejected</Text>
                  </View>
                  <View className="flex-1 bg-white rounded-xl border border-border-light border-t-[3px] border-t-gold py-3 px-2 items-center">
                    <Text className="text-[22px] font-extrabold text-ink" style={{ fontVariant: ['tabular-nums'] }}>{completedInspections.length}</Text>
                    <Text className="text-[10px] text-ink-sub font-semibold">Total</Text>
                  </View>
                </View>
                <View className="flex-row items-center gap-2">
                  <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">
                    Completed · {completedInspections.length}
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
            <InspectionRow item={item} index={index} total={completedInspections.length} />
          )}
          ListEmptyComponent={<HistoryEmpty label="No inspections completed yet." />}
        />
      ) : (
        <FlatList
          key="maintenance"
          data={resolvedMaintenance}
          keyExtractor={r => r.id}
          contentContainerStyle={{ paddingBottom: 32 }}
          refreshControl={
            <RefreshControl refreshing={isLoading} onRefresh={handleRefresh} tintColor="#0D9488" />
          }
          ListHeaderComponent={
            resolvedMaintenance.length > 0 ? (
              <View className="px-5 pt-3 mb-4">
                <View className="bg-white rounded-xl border border-border-light border-t-[3px] border-t-success flex-row items-center justify-between px-4 py-3 mb-4">
                  <Text className="text-[13px] font-semibold text-ink-sub">Total resolved</Text>
                  <Text className="text-[22px] font-extrabold text-success" style={{ fontVariant: ['tabular-nums'] }}>
                    {resolvedMaintenance.length}
                  </Text>
                </View>
                <View className="flex-row items-center gap-2">
                  <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">
                    Resolved · {resolvedMaintenance.length}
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
            <MaintenanceRow item={item} index={index} total={resolvedMaintenance.length} />
          )}
          ListEmptyComponent={<HistoryEmpty label="No resolved maintenance requests yet." />}
        />
      )}
    </SafeAreaView>
  );
}

// ── Sub-components ─────────────────────────────────────────────

function SegmentButton({
  label, count, active, onPress,
}: { label: string; count: number; active: boolean; onPress: () => void }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
      className="flex-1 flex-row items-center justify-center gap-1.5 py-2.5 rounded-lg"
      style={{ backgroundColor: active ? '#0F172A' : 'transparent' }}>
      <Text
        className="text-[13px] font-bold"
        style={{ color: active ? '#FFFFFF' : '#64748B' }}>
        {label}
      </Text>
      {count > 0 && (
        <View
          className="px-1.5 rounded-md"
          style={{ backgroundColor: active ? 'rgba(255,255,255,0.15)' : '#F1F5F9' }}>
          <Text
            className="text-[10px] font-bold"
            style={{ color: active ? '#0D9488' : '#94A3B8' }}>
            {count}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

function HistoryEmpty({ label }: { label: string }) {
  return (
    <View className="items-center py-20 px-8">
      <View className="w-16 h-16 rounded-2xl bg-teal-50 items-center justify-center mb-4">
        <Text className="text-3xl">📋</Text>
      </View>
      <Text className="text-[17px] font-bold text-ink mb-2">Nothing here yet</Text>
      <Text className="text-[13px] text-ink-muted text-center leading-5">{label}</Text>
    </View>
  );
}

function InspectionRow({ item, index, total }: { item: Inspection; index: number; total: number }) {
  const [expanded, setExpanded] = useState(false);
  const isApproved = item.decision === InspectionDecision.Approved;
  const accentColor = isApproved ? '#10B981' : '#EF4444';
  const badgeBg    = isApproved ? '#ECFDF5' : '#FEF2F2';
  const badgeColor = isApproved ? '#10B981' : '#EF4444';

  return (
    <TouchableOpacity
      onPress={() => setExpanded(e => !e)}
      activeOpacity={0.75}
      className="mx-5 bg-white overflow-hidden"
      style={{
        borderTopLeftRadius: index === 0 ? 12 : 0, borderTopRightRadius: index === 0 ? 12 : 0,
        borderBottomLeftRadius: index === total - 1 ? 12 : 0, borderBottomRightRadius: index === total - 1 ? 12 : 0,
        borderWidth: 1, borderColor: '#F1F5F9',
        borderBottomWidth: index === total - 1 ? 1 : 0, borderTopWidth: index === 0 ? 1 : 0,
        borderLeftWidth: 0, borderRightWidth: 0,
      }}>
      <View className="flex-row items-stretch">
        <View style={{ width: 4, backgroundColor: accentColor }} />
        <View className="flex-1 px-3.5 py-3.5">
          <View className="flex-row justify-between items-start mb-1">
            <View className="flex-1 mr-2">
              <Text className="text-[16px] font-bold text-ink mb-0.5">
                Room {item.room?.roomNumber ?? item.roomId}
              </Text>
              <Text className="text-[12px] text-ink-sub">
                Floor {item.room?.floor ?? '—'} · {item.room?.type ?? '—'}
              </Text>
            </View>
            <View className="flex-row items-center gap-2">
              <View className="px-2 py-1 rounded-md" style={{ backgroundColor: badgeBg }}>
                <Text className="text-[11px] font-bold" style={{ color: badgeColor }}>
                  {isApproved ? 'Approved' : 'Rejected'}
                </Text>
              </View>
              <Text className="text-[11px] text-ink-muted">{expanded ? '▲' : '▼'}</Text>
            </View>
          </View>

          {/* Rejection reason always visible */}
          {!isApproved && item.rejectionReason && (
            <View className="bg-red-50 border border-red-100 rounded-lg px-3 py-2 mt-1.5">
              <Text className="text-[10px] text-red-500 font-bold uppercase tracking-wide mb-0.5">Rejection Reason</Text>
              <Text className="text-[12px] text-red-700 leading-4">{item.rejectionReason}</Text>
            </View>
          )}

          <Text className="text-[11px] text-ink-muted mt-2">
            Inspected {item.inspectedAt ? formatRelative(item.inspectedAt) : formatRelative(item.createdAt)}
          </Text>

          {/* Expanded detail */}
          {expanded && (
            <View className="mt-3 pt-3 border-t border-divider gap-2">
              <View className="flex-row flex-wrap gap-x-6 gap-y-2">
                {item.room?.floor !== undefined && (
                  <ExpandDetail label="Floor" value={`Floor ${item.room.floor}`} />
                )}
                {item.room?.type && (
                  <ExpandDetail label="Room Type" value={item.room.type} />
                )}
                <ExpandDetail label="Inspection ID" value={`#${item.id.slice(-6).toUpperCase()}`} />
                <ExpandDetail label="Submitted" value={formatRelative(item.createdAt)} />
              </View>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

function MaintenanceRow({ item, index, total }: { item: MaintenanceRequest; index: number; total: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <TouchableOpacity
      onPress={() => setExpanded(e => !e)}
      activeOpacity={0.75}
      className="mx-5 bg-white overflow-hidden"
      style={{
        borderTopLeftRadius: index === 0 ? 12 : 0, borderTopRightRadius: index === 0 ? 12 : 0,
        borderBottomLeftRadius: index === total - 1 ? 12 : 0, borderBottomRightRadius: index === total - 1 ? 12 : 0,
        borderWidth: 1, borderColor: '#F1F5F9',
        borderBottomWidth: index === total - 1 ? 1 : 0, borderTopWidth: index === 0 ? 1 : 0,
        borderLeftWidth: 0, borderRightWidth: 0,
      }}>
      <View className="flex-row items-stretch">
        <View className="w-1 bg-success" />
        <View className="flex-1 px-3.5 py-3.5">
          <View className="flex-row justify-between items-start mb-1.5">
            <View className="flex-1 mr-3">
              <Text className="text-[16px] font-bold text-ink mb-0.5">
                Room {item.room?.roomNumber ?? item.roomId}
              </Text>
              <View className="flex-row items-center gap-1.5">
                <View className="bg-teal-50 border border-gold/20 px-2 py-0.5 rounded-md">
                  <Text className="text-[10px] font-bold text-gold">{item.category}</Text>
                </View>
                {item.assignedUser && (
                  <Text className="text-[11px] text-ink-muted">by {item.assignedUser.name}</Text>
                )}
              </View>
            </View>
            <View className="flex-row items-center gap-2">
              <View className="bg-success/10 px-2 py-1 rounded-md">
                <Text className="text-[11px] font-bold text-success">Resolved</Text>
              </View>
              <Text className="text-[11px] text-ink-muted">{expanded ? '▲' : '▼'}</Text>
            </View>
          </View>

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
            <View className="mt-3 pt-3 border-t border-divider gap-2">
              <View className="flex-row flex-wrap gap-x-6 gap-y-2">
                {item.reporter && <ExpandDetail label="Reported by" value={item.reporter.name} />}
                {item.assignedUser && <ExpandDetail label="Assigned to" value={item.assignedUser.name} />}
                <ExpandDetail label="Request ID" value={`#${item.id.slice(-6).toUpperCase()}`} />
                <ExpandDetail label="Created" value={formatRelative(item.createdAt)} />
              </View>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

function ExpandDetail({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text className="text-[10px] text-ink-muted uppercase tracking-wide mb-0.5">{label}</Text>
      <Text className="text-[13px] font-semibold text-ink">{value}</Text>
    </View>
  );
}
