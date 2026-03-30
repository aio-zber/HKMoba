import React, { useCallback } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { fetchMaintenanceRequestsThunk } from '@/store/slices/maintenanceSlice';
import { MaintenanceStackParamList } from '@/navigation/types';
import { MaintenanceRequest } from '@/types/domain.types';
import { MaintenanceStatus } from '@/types/enums';
import { useAuth } from '@/hooks/useAuth';
import { formatRelative } from '@/utils/dateUtils';

type Nav = NativeStackNavigationProp<MaintenanceStackParamList>;

const STATUS_CONFIG: Record<MaintenanceStatus, { label: string; color: string; bgColor: string }> = {
  [MaintenanceStatus.Received]:  { label: 'Received',   color: '#3B82F6', bgColor: '#EFF6FF' },
  [MaintenanceStatus.InProgress]:{ label: 'In Progress', color: '#F59E0B', bgColor: '#FFFBEB' },
  [MaintenanceStatus.Resolved]:  { label: 'Resolved',   color: '#10B981', bgColor: '#ECFDF5' },
};

export default function MaintenanceDashboardScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation<Nav>();
  const { requests, isLoading } = useSelector((state: RootState) => state.maintenance);
  const { user, signOut } = useAuth();

  useFocusEffect(useCallback(() => { dispatch(fetchMaintenanceRequestsThunk()); }, [dispatch]));

  const open     = requests.filter(r => r.status === MaintenanceStatus.Received).length;
  const inProg   = requests.filter(r => r.status === MaintenanceStatus.InProgress).length;
  const active   = requests.filter(r => r.status !== MaintenanceStatus.Resolved);

  return (
    <SafeAreaView className="flex-1 bg-cream">
      <FlatList
        data={active}
        keyExtractor={r => r.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={() => dispatch(fetchMaintenanceRequestsThunk())} tintColor="#0D9488" />
        }
        ListHeaderComponent={
          <View>
            {/* Header */}
            <View className="flex-row justify-between items-start px-5 pt-6 pb-5">
              <View>
                <Text className="text-[12px] text-ink-sub mb-0.5">Maintenance</Text>
                <Text className="text-[24px] font-extrabold text-ink tracking-tight">
                  {user?.name?.split(' ')[0] ?? 'Maintenance'}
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

            {/* KPI Strip */}
            <View className="flex-row px-5 gap-2.5 mb-6">
              <View className="flex-1 bg-white rounded-xl border border-border-light border-t-[3px] border-t-info py-3 px-2 items-center">
                <Text className="text-[24px] font-extrabold text-ink" style={{ fontVariant: ['tabular-nums'] }}>{open}</Text>
                <Text className="text-[10px] text-ink-sub font-semibold tracking-[0.3px]">Received</Text>
              </View>
              <View className="flex-1 bg-white rounded-xl border border-border-light border-t-[3px] border-t-warning py-3 px-2 items-center">
                <Text className="text-[24px] font-extrabold text-ink" style={{ fontVariant: ['tabular-nums'] }}>{inProg}</Text>
                <Text className="text-[10px] text-ink-sub font-semibold tracking-[0.3px]">In Progress</Text>
              </View>
              <View className="flex-1 bg-white rounded-xl border border-border-light border-t-[3px] border-t-gold py-3 px-2 items-center">
                <Text className="text-[24px] font-extrabold text-ink" style={{ fontVariant: ['tabular-nums'] }}>{requests.length}</Text>
                <Text className="text-[10px] text-ink-sub font-semibold tracking-[0.3px]">Total</Text>
              </View>
            </View>

            {/* Section label */}
            {active.length > 0 && (
              <View className="px-5 mb-2">
                <View className="flex-row items-center gap-2">
                  <Text className="text-[11px] font-bold text-ink-sub tracking-[1.5px] uppercase">
                    Active Tasks · {active.length}
                  </Text>
                  <View className="flex-1 h-px bg-divider" />
                </View>
              </View>
            )}
          </View>
        }
        ItemSeparatorComponent={() => (
          <View className="h-px bg-divider" style={{ marginLeft: 20 + 4 + 14 + 32 + 12 }} />
        )}
        renderItem={({ item, index }) => (
          <MaintenanceRow
            item={item}
            index={index}
            total={active.length}
            onPress={() => navigation.navigate('MaintenanceTaskDetail', { requestId: item.id })}
          />
        )}
        ListEmptyComponent={
          <View className="items-center py-20 px-8">
            <View className="w-16 h-16 rounded-2xl bg-teal-50 items-center justify-center mb-4">
              <Text className="text-3xl">🔧</Text>
            </View>
            <Text className="text-[17px] font-bold text-ink mb-2">No active tasks</Text>
            <Text className="text-[13px] text-ink-muted text-center leading-5">
              All maintenance requests have been resolved.
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function MaintenanceRow({
  item, index, total, onPress,
}: {
  item: MaintenanceRequest; index: number; total: number; onPress: () => void;
}) {
  const statusConfig = STATUS_CONFIG[item.status];
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.7}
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
        <View style={{ width: 4, backgroundColor: statusConfig.color }} />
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
            <View className="px-2 py-1 rounded-md" style={{ backgroundColor: statusConfig.bgColor }}>
              <Text className="text-[11px] font-bold" style={{ color: statusConfig.color }}>
                {statusConfig.label}
              </Text>
            </View>
          </View>
          <Text className="text-[13px] text-ink-sub leading-5 mb-2" numberOfLines={2}>
            {item.description}
          </Text>
          <View className="flex-row items-center justify-between">
            <Text className="text-[11px] text-ink-muted">{formatRelative(item.createdAt)}</Text>
            <Text className="text-base text-ink-muted">›</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}
