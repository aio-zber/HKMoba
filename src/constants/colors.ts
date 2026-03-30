export const Colors = {
  // Option B — Slate & Teal palette
  primary: '#0F172A',       // slate-900
  primaryLight: '#1E293B',  // slate-800
  primaryDark: '#020617',   // slate-950
  accent: '#0D9488',        // teal-600
  accentLight: '#14B8A6',   // teal-500
  accentDark: '#0F766E',    // teal-700

  // Backgrounds
  background: '#F8FAFC',    // slate-50
  surface: '#FFFFFF',
  surfaceElevated: '#F8FAFC',

  // Text
  textPrimary: '#0F172A',   // slate-900
  textSecondary: '#64748B', // slate-500
  textMuted: '#94A3B8',     // slate-400
  textInverse: '#FFFFFF',

  // Room status colors — vivid, unchanged
  status: {
    dirty: '#E74C3C',
    dirtyBg: '#FEF2F2',
    inProgress: '#F59E0B',
    inProgressBg: '#FFFBEB',
    pendingInspection: '#3B82F6',
    pendingInspectionBg: '#EFF6FF',
    inspected: '#10B981',
    inspectedBg: '#ECFDF5',
    available: '#22C55E',
    availableBg: '#F0FDF4',
    outOfOrder: '#8B5CF6',
    outOfOrderBg: '#F5F3FF',
  },

  // Semantic
  success: '#10B981',
  successBg: '#ECFDF5',
  warning: '#F59E0B',
  warningBg: '#FFFBEB',
  error: '#EF4444',
  errorBg: '#FEF2F2',
  info: '#3B82F6',
  infoBg: '#EFF6FF',

  // UI
  border: '#E2E8F0',        // slate-200
  borderLight: '#F1F5F9',   // slate-100
  divider: '#F1F5F9',       // slate-100
  shadow: 'rgba(15, 23, 42, 0.08)',
  overlay: 'rgba(0, 0, 0, 0.5)',

  // Offline banner
  offline: '#64748B',
  offlineBg: '#334155',
} as const;
