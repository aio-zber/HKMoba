import React from 'react';
import { View, ViewStyle } from 'react-native';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  elevated?: boolean;
  noPadding?: boolean;
}

export default function Card({ children, style, elevated = false, noPadding = false }: CardProps) {
  return (
    <View
      className={[
        'bg-white rounded-2xl',
        elevated ? 'shadow-lg' : 'shadow-md',
        noPadding ? '' : 'p-4',
      ].join(' ')}
      style={style}>
      {children}
    </View>
  );
}
