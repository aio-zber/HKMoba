import React, { useState } from 'react';
import {
  View, Text, ScrollView, Alert, Modal,
  TextInput, TouchableOpacity, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { AppDispatch } from '@/store';
import { RootState } from '@/store/rootReducer';
import { updateMaintenanceStatusThunk, escalateMaintenanceThunk } from '@/store/slices/maintenanceSlice';
import { MaintenanceStackParamList } from '@/navigation/types';
import { MaintenanceStatus } from '@/types/enums';
import Button from '@/components/common/Button';
import { formatRelative } from '@/utils/dateUtils';

type Route = RouteProp<MaintenanceStackParamList, 'MaintenanceTaskDetail'>;

const STATUS_NEXT: Partial<Record<MaintenanceStatus, MaintenanceStatus>> = {
  [MaintenanceStatus.Received]: MaintenanceStatus.InProgress,
  [MaintenanceStatus.InProgress]: MaintenanceStatus.Resolved,
};

const STATUS_LABEL: Record<MaintenanceStatus, string> = {
  [MaintenanceStatus.Received]: 'Start Working',
  [MaintenanceStatus.InProgress]: 'Mark as Resolved',
  [MaintenanceStatus.Resolved]: 'Resolved',
};

const STATUS_CONFIG: Record<MaintenanceStatus, { label: string; color: string; bgColor: string }> = {
  [MaintenanceStatus.Received]: { label: 'Received', color: '#3B82F6', bgColor: '#EFF6FF' },
  [MaintenanceStatus.InProgress]: { label: 'In Progress', color: '#F59E0B', bgColor: '#FFFBEB' },
  [MaintenanceStatus.Resolved]: { label: 'Resolved', color: '#10B981', bgColor: '#ECFDF5' },
};

export default function MaintenanceTaskDetailScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const { requestId } = route.params;
  const { requests, isUpdating } = useSelector((state: RootState) => state.maintenance);

  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [escalateNote, setEscalateNote] = useState('');

  const request = requests.find(r => r.id === requestId) ?? null;

  if (!request) {
    return (
      <SafeAreaView className="flex-1 bg-cream">
        <View className="flex-1 justify-center items-center gap-4">
          <Text className="text-base text-ink-sub">Request not found.</Text>
          <Button label="Go Back" onPress={() => navigation.goBack()} variant="ghost" />
        </View>
      </SafeAreaView>
    );
  }

  const nextStatus = STATUS_NEXT[request.status];
  const statusConfig = STATUS_CONFIG[request.status];
  const canEscalate = request.status === MaintenanceStatus.InProgress && !request.isEscalated;

  async function handleUpdateStatus() {
    if (!nextStatus) return;
    Alert.alert(
      'Update Status',
      `Mark this request as "${STATUS_CONFIG[nextStatus].label}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            const result = await dispatch(updateMaintenanceStatusThunk({ id: request!.id, status: nextStatus }));
            if (updateMaintenanceStatusThunk.fulfilled.match(result)) {
              if (nextStatus === MaintenanceStatus.Resolved) navigation.goBack();
            }
          },
        },
      ]
    );
  }

  async function handleEscalate() {
    if (escalateNote.trim().length < 10) {
      Alert.alert('Note Required', 'Please describe why this cannot be completed right now (at least 10 characters).');
      return;
    }
    const result = await dispatch(escalateMaintenanceThunk({ id: request!.id, note: escalateNote.trim() }));
    if (escalateMaintenanceThunk.fulfilled.match(result)) {
      setShowEscalateModal(false);
      setEscalateNote('');
      Alert.alert('Flagged', 'This task has been flagged for escalation. The supervisor has been notified.');
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0F172A' }}>
      {/* Dark hero */}
      <SafeAreaView edges={['top', 'left', 'right']} style={{ backgroundColor: '#0F172A' }}>
        <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 28 }}>
          <View style={{ marginBottom: 20 }}>
            <Button label="← Back" onPress={() => navigation.goBack()} variant="ghost" size="sm" />
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Text style={{ fontSize: 11, color: '#0D9488', fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase' }}>
              Maintenance Request
            </Text>
            {request.isEscalated && (
              <View style={{ backgroundColor: '#FEF3C7', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 }}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: '#D97706', letterSpacing: 0.5 }}>
                  ⚠ ESCALATED
                </Text>
              </View>
            )}
          </View>

          <Text style={{ fontSize: 52, fontWeight: '800', color: '#FFFFFF', letterSpacing: -1, lineHeight: 56, marginBottom: 4 }}>
            Room {request.room?.roomNumber ?? request.roomId}
          </Text>
          <Text style={{ fontSize: 14, color: '#94A3B8', marginBottom: 16 }}>
            {request.category}
          </Text>
          <View style={{
            alignSelf: 'flex-start',
            backgroundColor: statusConfig.bgColor,
            paddingHorizontal: 10, paddingVertical: 5, borderRadius: 12,
          }}>
            <Text style={{ fontSize: 12, fontWeight: '700', color: statusConfig.color }}>
              {statusConfig.label.toUpperCase()}
            </Text>
          </View>
        </View>
      </SafeAreaView>

      {/* Light bottom */}
      <View style={{
        flex: 1, backgroundColor: '#F8FAFC',
        borderTopLeftRadius: 28, borderTopRightRadius: 28,
      }}>
        <SafeAreaView edges={['bottom']} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>

            {/* Escalation note callout */}
            {request.isEscalated && request.escalationNote && (
              <View className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-4 mb-4">
                <View className="flex-row items-center gap-2 mb-2">
                  <Text className="text-[11px] font-bold text-amber-600 uppercase tracking-[1px]">
                    ⚠ Escalation Note
                  </Text>
                  {request.escalatedAt && (
                    <Text className="text-[10px] text-amber-500">{formatRelative(request.escalatedAt)}</Text>
                  )}
                </View>
                <Text className="text-[14px] text-amber-800 leading-5">{request.escalationNote}</Text>
              </View>
            )}

            {/* Details */}
            <View className="bg-white rounded-2xl shadow-md overflow-hidden mb-4">
              <View className="px-4 py-3 border-b border-divider">
                <Text className="text-[11px] font-semibold text-ink-sub uppercase tracking-[1px]">
                  Request Details
                </Text>
              </View>
              <View className="px-4">
                <DetailRow label="Category" value={request.category} />
                <DetailRow label="Reported by" value={request.reporter?.name ?? 'Unknown'} />
                <DetailRow label="Reported" value={formatRelative(request.createdAt)} />
                {request.resolvedAt && (
                  <DetailRow label="Resolved" value={formatRelative(request.resolvedAt)} last />
                )}
                {!request.resolvedAt && (
                  <DetailRow label="Status" value={statusConfig.label} last />
                )}
              </View>
            </View>

            {/* Description */}
            <View className="bg-white rounded-2xl shadow-md overflow-hidden mb-6">
              <View className="px-4 py-3 border-b border-divider">
                <Text className="text-[11px] font-semibold text-ink-sub uppercase tracking-[1px]">
                  Description
                </Text>
              </View>
              <View className="px-4 py-4">
                <Text className="text-[15px] text-ink-sub leading-6">{request.description}</Text>
              </View>
            </View>

            {/* Actions */}
            {nextStatus && (
              <Button
                label={STATUS_LABEL[request.status]}
                onPress={handleUpdateStatus}
                loading={isUpdating}
                variant={nextStatus === MaintenanceStatus.Resolved ? 'primary' : 'secondary'}
                fullWidth
                size="lg"
              />
            )}

            {canEscalate && (
              <View className="mt-3">
                <TouchableOpacity
                  onPress={() => setShowEscalateModal(true)}
                  activeOpacity={0.75}
                  className="flex-row items-center justify-center gap-2 py-3.5 px-4 rounded-xl border border-amber-300 bg-amber-50">
                  <Text className="text-[14px] font-bold text-amber-700">⚠ Cannot Complete Right Now</Text>
                </TouchableOpacity>
              </View>
            )}

            {request.isEscalated && request.status === MaintenanceStatus.InProgress && (
              <View className="mt-3 items-center py-3">
                <Text className="text-[12px] text-amber-600 font-semibold text-center">
                  This task has been flagged — awaiting supervisor review
                </Text>
              </View>
            )}

            {request.status === MaintenanceStatus.Resolved && (
              <View className="items-center py-4">
                <Text className="text-[28px] mb-2">✓</Text>
                <Text className="text-base font-semibold text-success">Request Resolved</Text>
                {request.resolvedAt && (
                  <Text className="text-sm text-ink-muted mt-1">{formatRelative(request.resolvedAt)}</Text>
                )}
              </View>
            )}

          </ScrollView>
        </SafeAreaView>
      </View>

      {/* Escalation Modal */}
      <Modal
        visible={showEscalateModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowEscalateModal(false)}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}>
          <TouchableOpacity
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)' }}
            activeOpacity={1}
            onPress={() => setShowEscalateModal(false)}
          />
          <View style={{
            backgroundColor: '#FFFFFF',
            borderTopLeftRadius: 24, borderTopRightRadius: 24,
            padding: 24, paddingBottom: 40,
          }}>
            {/* Handle bar */}
            <View style={{ width: 36, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginBottom: 20 }} />

            {/* Header */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: '#0F172A' }}>
                Flag for Escalation
              </Text>
            </View>
            <Text style={{ fontSize: 13, color: '#64748B', marginBottom: 20, lineHeight: 18 }}>
              Room {request.room?.roomNumber ?? request.roomId} · {request.category}
            </Text>

            <Text style={{ fontSize: 12, fontWeight: '700', color: '#92400E', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              Why can't this be completed right now?
            </Text>
            <TextInput
              value={escalateNote}
              onChangeText={setEscalateNote}
              multiline
              numberOfLines={4}
              placeholder="Describe the issue — e.g. requires specialist, missing parts, safety concern…"
              placeholderTextColor="#94A3B8"
              style={{
                backgroundColor: '#F8FAFC',
                borderWidth: 1.5,
                borderColor: escalateNote.length >= 10 ? '#FCD34D' : '#E2E8F0',
                borderRadius: 12,
                padding: 14,
                fontSize: 14,
                color: '#0F172A',
                minHeight: 110,
                textAlignVertical: 'top',
                marginBottom: 20,
              }}
            />

            <View style={{ flexDirection: 'row', gap: 10 }}>
              <TouchableOpacity
                onPress={() => { setShowEscalateModal(false); setEscalateNote(''); }}
                style={{
                  flex: 1, paddingVertical: 14, borderRadius: 12,
                  borderWidth: 1.5, borderColor: '#E2E8F0', alignItems: 'center',
                }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: '#64748B' }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleEscalate}
                disabled={isUpdating}
                style={{
                  flex: 2, paddingVertical: 14, borderRadius: 12,
                  backgroundColor: escalateNote.trim().length >= 10 ? '#D97706' : '#E2E8F0',
                  alignItems: 'center',
                }}>
                <Text style={{
                  fontSize: 14, fontWeight: '800',
                  color: escalateNote.trim().length >= 10 ? '#FFFFFF' : '#94A3B8',
                }}>
                  {isUpdating ? 'Submitting…' : 'Submit Escalation'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function DetailRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  return (
    <View className={`flex-row justify-between items-center py-3 ${last ? '' : 'border-b border-divider'}`}>
      <Text className="text-[13px] text-ink-sub font-medium">{label}</Text>
      <Text className="text-[13px] text-ink font-semibold flex-1 text-right ml-4" numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
}
