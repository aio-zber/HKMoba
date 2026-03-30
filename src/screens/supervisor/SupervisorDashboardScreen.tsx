import React, { useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { fetchRoomsThunk } from '@/store/slices/roomsSlice';
import { fetchInspectionQueueThunk } from '@/store/slices/inspectionSlice';
import { fetchAllMaintenanceThunk } from '@/store/slices/maintenanceSlice';
import { RoomStatusConfig } from '@/constants/roomStatus';
import { RoomStatus, MaintenanceStatus } from '@/types/enums';
import { useRoomsByStatus } from '@/hooks/useRoomStatus';
import OfflineBanner from '@/components/common/OfflineBanner';
import { useAuth } from '@/hooks/useAuth';
import { SupervisorTabParamList } from '@/navigation/types';
import { MaintenanceRequest } from '@/types/domain.types';
import { formatRelative } from '@/utils/dateUtils';

type Nav = NativeStackNavigationProp<SupervisorTabParamList>;

const STATUS_ORDER: RoomStatus[] = [
  RoomStatus.VacantDirty,
  RoomStatus.Cleaning,
  RoomStatus.VacantClean,
  RoomStatus.VacantReady,
  RoomStatus.OccupiedDirty,
  RoomStatus.OccupiedClean,
  RoomStatus.OutOfOrder,
  RoomStatus.DoNotDisturb,
];

export default function SupervisorDashboardScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<Nav>();
  const { user, signOut } = useAuth();
  const { isLoading } = useSelector((state: RootState) => state.rooms);
  const { pendingCount } = useSelector((state: RootState) => state.inspection);
  const { allRequests } = useSelector((state: RootState) => state.maintenance);
  const rooms = useRoomsByStatus();

  useFocusEffect(useCallback(() => {
    dispatch(fetchRoomsThunk());
    dispatch(fetchInspectionQueueThunk());
    dispatch(fetchAllMaintenanceThunk());
  }, [dispatch]));

  const maintOpen     = allRequests.filter(r => r.status === MaintenanceStatus.Received).length;
  const maintInProg   = allRequests.filter(r => r.status === MaintenanceStatus.InProgress).length;
  const maintResolved = allRequests.filter(r => r.status === MaintenanceStatus.Resolved).length;
  const maintActive   = allRequests.filter(r => r.status !== MaintenanceStatus.Resolved);

  const roomCounts: Record<RoomStatus, number> = {
    [RoomStatus.VacantDirty]:   rooms.vacantDirty.length,
    [RoomStatus.Cleaning]:      rooms.cleaning.length,
    [RoomStatus.VacantClean]:   rooms.vacantClean.length,
    [RoomStatus.VacantReady]:   rooms.vacantReady.length,
    [RoomStatus.OccupiedDirty]: rooms.occupiedDirty.length,
    [RoomStatus.OccupiedClean]: rooms.occupiedClean.length,
    [RoomStatus.OutOfOrder]:    rooms.outOfOrder.length,
    [RoomStatus.DoNotDisturb]:  rooms.doNotDisturb.length,
  };

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <OfflineBanner />
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={() => { dispatch(fetchRoomsThunk()); dispatch(fetchInspectionQueueThunk()); dispatch(fetchAllMaintenanceThunk()); }}
            tintColor="#0D9488"
          />
        }>

        {/* ── Header ── */}
        <View className="flex-row justify-between items-start px-5 pt-6 pb-5">
          <View>
            <Text className="text-[12px] text-ink-sub mb-0.5">Supervisor</Text>
            <Text className="text-[24px] font-extrabold text-ink tracking-tight">
              {user?.name?.split(' ')[0] ?? 'Supervisor'}
            </Text>
          </View>
          <View className="items-end gap-1.5">
            <View className="bg-navy px-2.5 py-1 rounded-lg">
              <Text className="text-[11px] text-gold font-bold tracking-[0.5px]">
                {user?.branch?.code ?? 'BRANCH'}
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

        {/* ── Inspection Alert Banner ── */}
        {pendingCount > 0 && (
          <TouchableOpacity
            onPress={() => navigation.navigate('InspectionQueue')}
            activeOpacity={0.85}
            className="mx-5 mb-5">
            <View className="rounded-xl overflow-hidden bg-navy">
              <View className="h-[3px] bg-info" />
              <View className="px-4 py-4 flex-row items-center justify-between">
                <View className="flex-1">
                  <View className="flex-row items-center gap-1.5 mb-2">
                    <View className="w-1.5 h-1.5 rounded-full bg-info" />
                    <Text className="text-[10px] text-info font-bold tracking-[1.5px] uppercase">
                      Action Required
                    </Text>
                  </View>
                  <Text className="text-[22px] font-extrabold text-white tracking-tight">
                    {pendingCount} Room{pendingCount > 1 ? 's' : ''} Awaiting
                  </Text>
                  <Text className="text-[12px] text-ink-muted mt-0.5">
                    Tap to begin inspections
                  </Text>
                </View>
                <View className="bg-info px-3.5 py-2 rounded-lg ml-4">
                  <Text className="text-white text-[13px] font-bold">Inspect →</Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* ── KPI Strip ── */}
        <View className="flex-row px-5 gap-2.5 mb-6">
          <KPICard value={rooms.vacantReady.length} label="Ready" accentClass="border-t-success" />
          <KPICard
            value={rooms.vacantDirty.length + rooms.cleaning.length}
            label="Cleaning"
            accentClass="border-t-warning"
          />
          <KPICard
            value={rooms.occupiedDirty.length + rooms.occupiedClean.length}
            label="Occupied"
            accentClass="border-t-gold"
          />
          <KPICard value={rooms.outOfOrder.length} label="OOO" accentClass="border-t-out-of-order" />
        </View>

        {/* ── Room Status Overview ── */}
        <View className="px-5 mb-5">
          <View className="flex-row items-center gap-2 mb-2.5">
            <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">
              Room Overview · {rooms.all.length}
            </Text>
            <View className="flex-1 h-px bg-divider" />
          </View>

          <View className="bg-white rounded-xl border border-border-light overflow-hidden">
            {STATUS_ORDER.map((status, i) => {
              const config = RoomStatusConfig[status];
              const count = roomCounts[status];
              return (
                <View key={status}>
                  {i > 0 && <View className="h-px bg-divider" style={{ marginLeft: 16 }} />}
                  <View className="flex-row items-stretch">
                    <View style={{ width: 4, backgroundColor: config.color }} />
                    <View className="flex-1 flex-row items-center justify-between px-4 py-3">
                      <View className="flex-row items-center gap-2.5">
                        <View
                          className="w-7 h-7 rounded-lg items-center justify-center"
                          style={{ backgroundColor: config.bgColor }}>
                          <Text className="text-[10px] font-bold" style={{ color: config.color }}>
                            {config.shortLabel}
                          </Text>
                        </View>
                        <Text className="text-[14px] font-semibold text-ink">{config.label}</Text>
                      </View>
                      <Text
                        className="text-[20px] font-extrabold"
                        style={{ color: count > 0 ? config.color : '#94A3B8', fontVariant: ['tabular-nums'] }}>
                        {count}
                      </Text>
                    </View>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* ── Maintenance Section ── */}
        <View className="px-5">
          <View className="flex-row items-center gap-2 mb-2.5">
            <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">
              Maintenance
            </Text>
            <View className="flex-1 h-px bg-divider" />
            {allRequests.length > 0 && (
              <Text className="text-[11px] text-ink-muted">{allRequests.length} total</Text>
            )}
          </View>

          {/* Maintenance KPI row */}
          <View className="flex-row gap-2.5 mb-3">
            <View className="flex-1 bg-white rounded-xl border border-border-light border-t-[3px] border-t-info py-2.5 px-2 items-center">
              <Text className="text-[20px] font-extrabold text-ink" style={{ fontVariant: ['tabular-nums'] }}>{maintOpen}</Text>
              <Text className="text-[10px] text-ink-sub font-semibold">Received</Text>
            </View>
            <View className="flex-1 bg-white rounded-xl border border-border-light border-t-[3px] border-t-warning py-2.5 px-2 items-center">
              <Text className="text-[20px] font-extrabold text-ink" style={{ fontVariant: ['tabular-nums'] }}>{maintInProg}</Text>
              <Text className="text-[10px] text-ink-sub font-semibold">In Progress</Text>
            </View>
            <View className="flex-1 bg-white rounded-xl border border-border-light border-t-[3px] border-t-success py-2.5 px-2 items-center">
              <Text className="text-[20px] font-extrabold text-ink" style={{ fontVariant: ['tabular-nums'] }}>{maintResolved}</Text>
              <Text className="text-[10px] text-ink-sub font-semibold">Resolved</Text>
            </View>
          </View>

          {/* Active maintenance requests list */}
          {maintActive.length > 0 ? (
            <View className="bg-white rounded-xl border border-border-light overflow-hidden">
              {maintActive.slice(0, 4).map((req, i) => (
                <View key={req.id}>
                  {i > 0 && <View className="h-px bg-divider" style={{ marginLeft: 16 }} />}
                  <MaintenanceRow request={req} />
                </View>
              ))}
              {maintActive.length > 4 && (
                <View className="h-px bg-divider" />
              )}
              {maintActive.length > 4 && (
                <View className="px-4 py-3 items-center">
                  <Text className="text-[12px] text-ink-sub font-semibold">
                    +{maintActive.length - 4} more active request{maintActive.length - 4 > 1 ? 's' : ''}
                  </Text>
                </View>
              )}
            </View>
          ) : (
            <View className="bg-white rounded-xl border border-border-light px-4 py-5 items-center">
              <Text className="text-[13px] text-ink-muted">No active maintenance requests</Text>
            </View>
          )}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

function KPICard({ value, label, accentClass }: { value: number; label: string; accentClass: string }) {
  return (
    <View className={`flex-1 bg-white rounded-xl border border-border-light border-t-[3px] ${accentClass} py-3 px-2 items-center`}>
      <Text className="text-[24px] font-extrabold text-ink leading-none mb-1" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      <Text className="text-[10px] text-ink-sub font-semibold text-center tracking-[0.3px]">{label}</Text>
    </View>
  );
}

const MAINT_STATUS_COLOR: Record<MaintenanceStatus, string> = {
  [MaintenanceStatus.Received]:  '#3B82F6',
  [MaintenanceStatus.InProgress]:'#F59E0B',
  [MaintenanceStatus.Resolved]:  '#10B981',
};

function MaintenanceRow({ request }: { request: MaintenanceRequest }) {
  const color = MAINT_STATUS_COLOR[request.status];
  const label = request.status === MaintenanceStatus.Received ? 'Received'
    : request.status === MaintenanceStatus.InProgress ? 'In Progress' : 'Resolved';
  const bgColor = request.status === MaintenanceStatus.Received ? '#EFF6FF'
    : request.status === MaintenanceStatus.InProgress ? '#FFFBEB' : '#ECFDF5';

  return (
    <View className="flex-row items-stretch">
      <View style={{ width: 4, backgroundColor: color }} />
      <View className="flex-1 flex-row items-center px-3.5 py-3 gap-2.5">
        <View className="flex-1">
          <Text className="text-[14px] font-bold text-ink mb-0.5">
            Room {request.room?.roomNumber ?? request.roomId}
          </Text>
          <Text className="text-[12px] text-ink-sub">{request.category} · {formatRelative(request.createdAt)}</Text>
        </View>
        <View className="px-2 py-1 rounded-md" style={{ backgroundColor: bgColor }}>
          <Text className="text-[10px] font-bold" style={{ color }}>{label}</Text>
        </View>
      </View>
    </View>
  );
}
