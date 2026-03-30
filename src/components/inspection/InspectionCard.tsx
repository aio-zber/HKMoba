import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Inspection } from '@/types/domain.types';
import { formatRelative } from '@/utils/dateUtils';
import { RoomType } from '@/types/enums';
import { getRoomTypeConfig } from '@/utils/roomUtils';

interface InspectionCardProps {
  inspection: Inspection;
  index: number;
  onPress: () => void;
}

export default function InspectionCard({ inspection, index, onPress }: InspectionCardProps) {
  const room = inspection.room;
  const typeConfig = room ? getRoomTypeConfig(room.type as RoomType) : null;
  const accentColor = typeConfig?.color ?? '#3B82F6';

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7} className="flex-row items-stretch">
      {/* GoAudit left accent bar */}
      <View style={{ width: 4, backgroundColor: accentColor }} />

      <View className="flex-1 flex-row items-center px-3.5 py-3.5 gap-3">
        {/* Queue number */}
        <View className="w-8 h-8 rounded-lg bg-info/10 justify-center items-center">
          <Text className="text-[13px] font-bold text-info">{index + 1}</Text>
        </View>

        {/* Room info */}
        <View className="flex-1">
          <View className="flex-row items-center gap-1.5 mb-0.5">
            <Text className="text-[16px] font-bold text-ink">
              Room {room?.roomNumber ?? inspection.roomId}
            </Text>
            {typeConfig && (
              <View className="px-1.5 py-0.5 rounded-md" style={{ backgroundColor: typeConfig.bgColor }}>
                <Text className="text-[10px] font-bold" style={{ color: typeConfig.color }}>
                  {typeConfig.shortLabel}
                </Text>
              </View>
            )}
          </View>
          <Text className="text-[12px] text-ink-sub">
            {typeConfig?.label ?? 'General'} · Floor {room?.floor ?? '—'}
          </Text>
          <Text className="text-[11px] text-ink-muted mt-0.5">
            Submitted {formatRelative(inspection.createdAt)}
          </Text>
        </View>

        {/* Inspect CTA */}
        <View className="items-center gap-1">
          <View className="bg-teal-50 border border-gold/30 px-2.5 py-1.5 rounded-lg">
            <Text className="text-[11px] font-bold text-gold">Inspect</Text>
          </View>
          <Text className="text-base text-ink-muted">›</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}
