import React from 'react';
import { RoomStatus } from '@/types/enums';
import { RoomStatusConfig } from '@/constants/roomStatus';
import Badge from '@/components/common/Badge';
import { ViewStyle } from 'react-native';

interface RoomStatusBadgeProps {
  status: RoomStatus;
  style?: ViewStyle;
  small?: boolean;
}

export default function RoomStatusBadge({ status, style, small }: RoomStatusBadgeProps) {
  const config = RoomStatusConfig[status];
  return (
    <Badge
      label={small ? config.shortLabel : config.label}
      color={config.color}
      bgColor={config.bgColor}
      style={style}
      small={small}
    />
  );
}
