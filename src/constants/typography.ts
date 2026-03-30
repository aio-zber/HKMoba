import { StyleSheet } from 'react-native';

export const FontSize = {
  xs: 11,
  sm: 13,
  base: 16,
  md: 18,
  lg: 20,
  xl: 24,
  xxl: 28,
  xxxl: 36,
} as const;

export const FontWeight = {
  regular: '400' as const,
  medium: '500' as const,
  semibold: '600' as const,
  bold: '700' as const,
};

export const LineHeight = {
  tight: 1.2,
  normal: 1.5,
  relaxed: 1.75,
} as const;

export const Typography = StyleSheet.create({
  h1: { fontSize: FontSize.xxxl, fontWeight: FontWeight.bold, lineHeight: FontSize.xxxl * 1.2 },
  h2: { fontSize: FontSize.xxl, fontWeight: FontWeight.bold, lineHeight: FontSize.xxl * 1.2 },
  h3: { fontSize: FontSize.xl, fontWeight: FontWeight.semibold, lineHeight: FontSize.xl * 1.3 },
  h4: { fontSize: FontSize.lg, fontWeight: FontWeight.semibold, lineHeight: FontSize.lg * 1.3 },
  bodyLarge: { fontSize: FontSize.md, fontWeight: FontWeight.regular, lineHeight: FontSize.md * 1.5 },
  body: { fontSize: FontSize.base, fontWeight: FontWeight.regular, lineHeight: FontSize.base * 1.5 },
  bodySmall: { fontSize: FontSize.sm, fontWeight: FontWeight.regular, lineHeight: FontSize.sm * 1.5 },
  label: { fontSize: FontSize.sm, fontWeight: FontWeight.medium, lineHeight: FontSize.sm * 1.4 },
  caption: { fontSize: FontSize.xs, fontWeight: FontWeight.regular, lineHeight: FontSize.xs * 1.4 },
});
