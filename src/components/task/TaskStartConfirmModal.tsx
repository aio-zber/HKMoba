import React from 'react';
import { View, Text, Modal, TouchableOpacity } from 'react-native';
import { Task } from '@/types/domain.types';
import Button from '@/components/common/Button';
import { getRoomTypeLabel } from '@/utils/roomUtils';
import { RoomType } from '@/types/enums';

interface TaskStartConfirmModalProps {
  task: Task | null;
  visible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export default function TaskStartConfirmModal({
  task,
  visible,
  onConfirm,
  onCancel,
  isLoading,
}: TaskStartConfirmModalProps) {
  if (!task) return null;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <TouchableOpacity
        className="flex-1 bg-black/40 justify-center items-center px-5"
        activeOpacity={1}
        onPress={onCancel}>
        <TouchableOpacity activeOpacity={1} className="bg-white rounded-2xl p-6 w-full shadow-xl">
          <Text className="text-[11px] font-semibold text-gold uppercase tracking-[1.5px] mb-1">
            Ready to Clean
          </Text>
          <Text className="text-[22px] font-bold text-ink mb-4">
            Room {task.room.roomNumber}
          </Text>

          <View className="h-px bg-divider mb-4" />

          <View className="gap-3 mb-6">
            <View className="flex-row justify-between">
              <Text className="text-sm text-ink-sub font-medium">Floor</Text>
              <Text className="text-sm text-ink font-semibold">{task.room.floor}</Text>
            </View>
            <View className="flex-row justify-between">
              <Text className="text-sm text-ink-sub font-medium">Type</Text>
              <Text className="text-sm text-ink font-semibold">
                {getRoomTypeLabel(task.room.type as RoomType)}
              </Text>
            </View>
            {task.room.notes ? (
              <View className="bg-warning-bg rounded-xl p-3 mt-1">
                <Text className="text-[11px] font-semibold text-warning mb-0.5">Note</Text>
                <Text className="text-sm text-ink-sub italic">{task.room.notes}</Text>
              </View>
            ) : null}
          </View>

          <View className="flex-row gap-3">
            <Button label="Cancel" variant="ghost" onPress={onCancel} style={{ flex: 1 }} />
            <Button label="Start Cleaning" variant="primary" onPress={onConfirm} loading={isLoading} style={{ flex: 1 }} />
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}
