/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Option B — Slate & Teal
        navy: '#0F172A',           // slate-900 — primary/header
        'navy-light': '#1E293B',   // slate-800
        'navy-dark': '#020617',    // slate-950
        gold: '#0D9488',           // teal-600 — accent
        'gold-light': '#14B8A6',   // teal-500
        'gold-dark': '#0F766E',    // teal-700
        cream: '#F8FAFC',          // slate-50 — background
        ink: '#0F172A',            // slate-900 — primary text
        'ink-sub': '#64748B',      // slate-500 — secondary text
        'ink-muted': '#94A3B8',    // slate-400 — muted text
        'border-ui': '#E2E8F0',    // slate-200
        'border-light': '#F1F5F9', // slate-100
        divider: '#F1F5F9',        // slate-100
        offline: '#334155',        // slate-700
        // Room status (unchanged — vivid and clear)
        dirty: '#E74C3C',
        'dirty-bg': '#FEF2F2',
        progress: '#F59E0B',
        'progress-bg': '#FFFBEB',
        pending: '#3B82F6',
        'pending-bg': '#EFF6FF',
        inspected: '#10B981',
        'inspected-bg': '#ECFDF5',
        available: '#22C55E',
        'available-bg': '#F0FDF4',
        'out-of-order': '#8B5CF6',
        'out-of-order-bg': '#F5F3FF',
        // Semantic
        success: '#10B981',
        'success-bg': '#ECFDF5',
        warning: '#F59E0B',
        'warning-bg': '#FFFBEB',
        danger: '#EF4444',
        'danger-bg': '#FEF2F2',
        info: '#3B82F6',
        'info-bg': '#EFF6FF',
        // Teal surface tints (for active/highlight states)
        'teal-50': '#F0FDFA',
        'teal-100': '#CCFBF1',
      },
    },
  },
  plugins: [],
};
