import React, { useState } from 'react';
import {
  View, Text, Modal, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform,
} from 'react-native';
import Button from '@/components/common/Button';

interface RejectionReasonModalProps {
  visible: boolean;
  roomNumber?: string;
  onConfirm: (reason: string) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function RejectionReasonModal({
  visible,
  roomNumber,
  onConfirm,
  onCancel,
  isLoading,
}: RejectionReasonModalProps) {
  const [reason, setReason] = useState('');
  const canSubmit = reason.trim().length >= 10;

  function handleConfirm() {
    if (canSubmit) {
      onConfirm(reason.trim());
      setReason('');
    }
  }

  function handleCancel() {
    setReason('');
    onCancel();
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={handleCancel}>
      <KeyboardAvoidingView
        className="flex-1 justify-end"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <TouchableOpacity
          className="absolute inset-0 bg-black/40"
          activeOpacity={1}
          onPress={handleCancel}
        />
        <View className="bg-white rounded-t-[24px] px-6 pt-6 pb-10 shadow-xl">
          <View className="w-10 h-1 bg-border-ui rounded-full self-center mb-6" />

          <Text className="text-[11px] font-semibold text-danger uppercase tracking-[1.5px] mb-1">
            Rejection
          </Text>
          <Text className="text-[22px] font-bold text-ink mb-1">Room {roomNumber}</Text>
          <Text className="text-sm text-ink-sub mb-5">
            Describe what needs to be addressed before re-inspection.
          </Text>

          <TextInput
            className="border-[1.5px] border-border-ui rounded-2xl p-4 text-base text-ink min-h-[100px] mb-1 bg-cream"
            placeholder="e.g. Bathroom tiles not scrubbed, linens not replaced..."
            placeholderTextColor="#94A3B8"
            value={reason}
            onChangeText={setReason}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            maxLength={300}
          />
          <Text className="text-[11px] text-ink-muted text-right mb-5">{reason.length}/300</Text>

          <View className="flex-row gap-3">
            <Button label="Cancel" variant="ghost" onPress={handleCancel} style={{ flex: 1 }} />
            <Button
              label="Reject Room"
              variant="danger"
              onPress={handleConfirm}
              disabled={!canSubmit}
              loading={isLoading}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
