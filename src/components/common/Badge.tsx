import React from 'react';
import { View, Text, ViewStyle } from 'react-native';

interface BadgeProps {
  label: string;
  color: string;
  bgColor: string;
  style?: ViewStyle;
  small?: boolean;
}

export default function Badge({ label, color, bgColor, style, small = false }: BadgeProps) {
  return (
    <View
      className={`self-start rounded-full ${small ? 'py-0.5 px-[5px]' : 'py-[3px] px-2'}`}
      style={[{ backgroundColor: bgColor }, style]}>
      <Text
        className={`font-semibold ${small ? 'text-xs' : 'text-sm'}`}
        style={{ color }}>
        {label}
      </Text>
    </View>
  );
}
