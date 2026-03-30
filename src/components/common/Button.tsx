import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, ViewStyle } from 'react-native';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
}

const containerVariant: Record<Variant, string> = {
  primary: 'bg-gold',
  secondary: 'bg-navy',
  danger: 'bg-danger',
  ghost: 'bg-transparent border-[1.5px] border-gold',
};

const containerSize: Record<Size, string> = {
  sm: 'py-1.5 px-3',
  md: 'py-[11px] px-6',
  lg: 'py-[14px] px-8',
};

const labelVariant: Record<Variant, string> = {
  primary: 'text-white',
  secondary: 'text-white',
  danger: 'text-white',
  ghost: 'text-gold',
};

const labelSize: Record<Size, string> = {
  sm: 'text-sm',
  md: 'text-base',
  lg: 'text-[17px]',
};

export default function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.75}
      className={[
        'items-center justify-center rounded-xl',
        containerVariant[variant],
        containerSize[size],
        fullWidth ? 'w-full' : '',
        isDisabled ? 'opacity-40' : '',
      ].join(' ')}
      style={style}>
      {loading ? (
        <ActivityIndicator color={variant === 'ghost' ? '#0D9488' : '#FFFFFF'} size="small" />
      ) : (
        <Text className={`font-semibold tracking-[0.4px] ${labelVariant[variant]} ${labelSize[size]}`}>
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}
