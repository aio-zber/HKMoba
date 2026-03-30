import React from 'react';
import { Text, TextStyle } from 'react-native';
import { formatElapsedSeconds } from '@/utils/dateUtils';
import { Config } from '@/constants/config';

interface TimerDisplayProps {
  elapsedSeconds: number;
  style?: TextStyle;
}

export default function TimerDisplay({ elapsedSeconds, style }: TimerDisplayProps) {
  const isOvertime = elapsedSeconds > Config.CLEANING_OVERTIME_THRESHOLD_MINUTES * 60;

  return (
    <Text
      className={`text-[48px] font-bold tracking-[2px] ${isOvertime ? 'text-danger' : 'text-gold'}`}
      style={[{ fontVariant: ['tabular-nums'] }, style]}>
      {formatElapsedSeconds(elapsedSeconds)}
    </Text>
  );
}
