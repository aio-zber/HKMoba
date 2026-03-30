import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Task } from '@/types/domain.types';
import { getRoomTypeConfig } from '@/utils/roomUtils';
import { RoomStatus, RoomType } from '@/types/enums';
import { RoomStatusConfig } from '@/constants/roomStatus';

interface RoomQueueItemProps {
  task: Task;
  position: number;
  onPress: () => void;
}

export default function RoomQueueItem({ task, position, onPress }: RoomQueueItemProps) {
  const typeConfig = getRoomTypeConfig(task.room.type as RoomType);
  const statusConfig = RoomStatusConfig[task.room.status as RoomStatus] ?? RoomStatusConfig[RoomStatus.VacantDirty];

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} className="flex-row items-stretch">
      {/* GoAudit left accent bar — dynamic color, must use style */}
      <View style={{ width: 4, backgroundColor: typeConfig.color }} />

      <View className="flex-1 flex-row items-center px-3.5 py-3.5 gap-3">
        {/* Queue position */}
        <View
          className="w-8 h-8 rounded-lg justify-center items-center"
          style={{ backgroundColor: typeConfig.bgColor }}>
          <Text className="text-[13px] font-bold" style={{ color: typeConfig.color }}>{position}</Text>
        </View>

        {/* Room info */}
        <View className="flex-1">
          <View className="flex-row items-center gap-1.5 mb-0.5">
            <Text className="text-[16px] font-bold text-ink">Room {task.room.roomNumber}</Text>
            <View className="px-1.5 py-0.5 rounded-md" style={{ backgroundColor: typeConfig.bgColor }}>
              <Text className="text-[10px] font-bold" style={{ color: typeConfig.color }}>
                {typeConfig.shortLabel}
              </Text>
            </View>
          </View>
          <Text className="text-[12px] text-ink-sub">
            Floor {task.room.floor}{task.room.notes ? ` · ${task.room.notes}` : ''}
          </Text>
        </View>

        {/* Status badge + chevron */}
        <View className="items-end gap-1">
          <View className="px-1.5 py-0.5 rounded-md" style={{ backgroundColor: statusConfig.bgColor }}>
            <Text className="text-[10px] font-bold" style={{ color: statusConfig.color }}>
              {statusConfig.shortLabel}
            </Text>
          </View>
          <Text className="text-base text-ink-muted">›</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
