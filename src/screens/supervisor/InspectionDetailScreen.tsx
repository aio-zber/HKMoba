import React, { useState } from 'react';
import { View, Text, ScrollView, Alert, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { approveRoomThunk, rejectRoomThunk } from '@/store/slices/inspectionSlice';
import { SupervisorStackParamList } from '@/navigation/types';
import Button from '@/components/common/Button';
import RoomStatusBadge from '@/components/room/RoomStatusBadge';
import RejectionReasonModal from '@/components/inspection/RejectionReasonModal';
import { formatRelative } from '@/utils/dateUtils';
import { getRoomTypeConfig } from '@/utils/roomUtils';
import { RoomStatus, RoomType } from '@/types/enums';

type Route = RouteProp<SupervisorStackParamList, 'InspectionDetail'>;

const CHECKLIST = [
  'Bed linens replaced and neatly made',
  'Bathroom fully cleaned and sanitized',
  'Floors vacuumed and mopped',
  'Toiletries and amenities restocked',
  'Trash emptied and bins clean',
  'No visible damages or defects',
];

export default function InspectionDetailScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const { inspectionId } = route.params;
  const { pendingQueue, isUpdating } = useSelector((state: RootState) => state.inspection);
  const isOnline = useSelector((state: RootState) => state.offline.isOnline);

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [checked, setChecked] = useState<Set<number>>(new Set());

  const inspection = pendingQueue.find(i => i.id === inspectionId) ?? null;

  if (!inspection) {
    return (
      <SafeAreaView className="flex-1 bg-cream">
        <View className="flex-1 justify-center items-center gap-4">
          <Text className="text-base text-ink-sub">Inspection not found or already processed.</Text>
          <Button label="Go Back" onPress={() => navigation.goBack()} variant="ghost" />
        </View>
      </SafeAreaView>
    );
  }

  const room = inspection.room;
  const typeConfig = room ? getRoomTypeConfig(room.type as RoomType) : null;
  const allChecked = checked.size === CHECKLIST.length;

  function toggleCheck(index: number) {
    setChecked(prev => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  async function handleApprove() {
    if (!isOnline) {
      Alert.alert('Offline', 'Inspection approval requires an internet connection.');
      return;
    }
    if (!allChecked) {
      Alert.alert(
        'Checklist Incomplete',
        `${CHECKLIST.length - checked.size} item${CHECKLIST.length - checked.size > 1 ? 's' : ''} not yet verified. Approve anyway?`,
        [
          { text: 'Go Back', style: 'cancel' },
          {
            text: 'Approve Anyway',
            onPress: () => confirmApprove(),
          },
        ]
      );
      return;
    }
    confirmApprove();
  }

  function confirmApprove() {
    Alert.alert('Approve Room?', `Mark Room ${room?.roomNumber} as Vacant Ready?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Approve',
        onPress: async () => {
          const result = await dispatch(approveRoomThunk(inspection!.id));
          if (approveRoomThunk.fulfilled.match(result)) navigation.goBack();
        },
      },
    ]);
  }

  async function handleReject(reason: string) {
    const result = await dispatch(rejectRoomThunk({ inspectionId: inspection!.id, reason }));
    if (rejectRoomThunk.fulfilled.match(result)) {
      setShowRejectModal(false);
      navigation.goBack();
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0F172A' }}>

      {/* Dark hero — room identity */}
      <SafeAreaView edges={['top', 'left', 'right']} style={{ backgroundColor: '#0F172A' }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28 }}>
          <View style={{ marginBottom: 20 }}>
            <Button label="← Back" onPress={() => navigation.goBack()} variant="ghost" size="sm" />
          </View>

          {/* Type badge + label */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            {typeConfig && (
              <View style={{ backgroundColor: typeConfig.bgColor, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: typeConfig.color }}>{typeConfig.shortLabel}</Text>
              </View>
            )}
            <Text style={{ fontSize: 11, color: '#94A3B8', fontWeight: '600', letterSpacing: 1.5, textTransform: 'uppercase' }}>
              Pending Inspection
            </Text>
          </View>

          <Text style={{ fontSize: 52, fontWeight: '800', color: '#FFFFFF', letterSpacing: -1, lineHeight: 56, marginBottom: 4 }}>
            Room {room?.roomNumber}
          </Text>
          <Text style={{ fontSize: 15, color: '#94A3B8', marginBottom: 16 }}>
            Floor {room?.floor}{typeConfig ? ` · ${typeConfig.label}` : ''}
          </Text>
          <RoomStatusBadge status={RoomStatus.VacantClean} />
        </View>
      </SafeAreaView>

      {/* Light bottom */}
      <View style={{
        flex: 1, backgroundColor: '#F8FAFC',
        borderTopLeftRadius: 28, borderTopRightRadius: 28,
      }}>
        <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>

            {/* Details */}
            <View className="bg-white rounded-2xl shadow-md overflow-hidden mb-4">
              <View className="px-4 py-3 border-b border-divider">
                <Text className="text-[11px] font-semibold text-ink-sub uppercase tracking-[1px]">
                  Inspection Details
                </Text>
              </View>
              <View className="px-4">
                <DetailRow label="Submitted" value={formatRelative(inspection.createdAt)} />
                <DetailRow label="Inspection ID" value={`#${inspection.id.slice(-6).toUpperCase()}`} last />
              </View>
            </View>

            {/* Checklist */}
            <View className="bg-white rounded-2xl shadow-md overflow-hidden mb-6">
              <View className="px-4 py-3 border-b border-divider flex-row items-center justify-between">
                <View className="flex-row items-center gap-2">
                  <View className={`w-2 h-2 rounded-full ${allChecked ? 'bg-success' : 'bg-border-ui'}`} />
                  <Text className={`text-[11px] font-semibold uppercase tracking-[1px] ${allChecked ? 'text-success' : 'text-ink-sub'}`}>
                    Inspection Checklist
                  </Text>
                </View>
                <Text className={`text-[11px] font-bold ${allChecked ? 'text-success' : 'text-ink-muted'}`}>
                  {checked.size}/{CHECKLIST.length}
                </Text>
              </View>
              <View className="px-4 py-1">
                {CHECKLIST.map((item, i) => {
                  const isChecked = checked.has(i);
                  return (
                    <TouchableOpacity
                      key={item}
                      onPress={() => toggleCheck(i)}
                      activeOpacity={0.6}
                      className={`flex-row items-center py-3.5 gap-3 ${i < CHECKLIST.length - 1 ? 'border-b border-divider' : ''}`}>
                      <View
                        className="w-5 h-5 rounded-md items-center justify-center"
                        style={{
                          backgroundColor: isChecked ? '#10B981' : '#FFFFFF',
                          borderWidth: 1.5,
                          borderColor: isChecked ? '#10B981' : '#CBD5E1',
                        }}>
                        {isChecked && (
                          <Text style={{ fontSize: 11, color: '#FFFFFF', fontWeight: '800', lineHeight: 14 }}>✓</Text>
                        )}
                      </View>
                      <Text
                        className="text-[14px] flex-1"
                        style={{ color: isChecked ? '#0F172A' : '#64748B', fontWeight: isChecked ? '600' : '400' }}>
                        {item}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              {!allChecked && (
                <View className="px-4 py-2.5 bg-amber-50 border-t border-amber-100">
                  <Text className="text-[11px] text-amber-700 font-medium text-center">
                    Tap each item to verify before approving
                  </Text>
                </View>
              )}
            </View>

            {/* Actions */}
            <View className="flex-row gap-3">
              <Button
                label="Reject"
                variant="danger"
                onPress={() => setShowRejectModal(true)}
                style={{ flex: 1 }}
                disabled={isUpdating}
              />
              <Button
                label={allChecked ? 'Approve ✓' : 'Approve'}
                variant="primary"
                onPress={handleApprove}
                loading={isUpdating}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>

      <RejectionReasonModal
        visible={showRejectModal}
        roomNumber={room?.roomNumber}
        onConfirm={handleReject}
        onCancel={() => setShowRejectModal(false)}
        isLoading={isUpdating}
      />
    </View>
  );
}

function DetailRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View className={`flex-row justify-between items-center py-3 ${last ? '' : 'border-b border-divider'}`}>
      <Text className="text-[13px] text-ink-sub font-medium">{label}</Text>
      <Text className="text-[13px] text-ink font-semibold">{value}</Text>
    </View>
  );
}
