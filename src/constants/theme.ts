export const Colors = {
  // Brand & Light Mode (Beranda, Latihan, Peringkat, Profil)
  primary: '#2B5BF5',
  primaryDark: '#1E46C8',
  primaryLight: '#EBF0FF',
  background: '#F4F6FA',
  surface: '#FFFFFF',
  surfaceMuted: '#F1F5F9',
  border: '#E2E8F0',
  textPrimary: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',

  // Accents
  success: '#10B981',
  successLight: '#D1FAE5',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  danger: '#EF4444',
  dangerLight: '#FEE2E2',
  orange: '#F97316',
  orangePressed: '#EA580C',

  // Dark Mode (ASALink Arena: Join, Play, Result)
  arenaBg: '#0B0F26',
  arenaSurface: '#151B38',
  arenaSurfaceElevated: '#1E264A',
  arenaBorder: '#28315A',
  arenaTextPrimary: '#F8FAFC',
  arenaTextSecondary: '#94A3B8',
  arenaAccentPurple: '#6366F1',
  arenaMint: '#5EEAD4',
  arenaMintText: '#064E3B',

  // Quiz Answer Cards (2x2 Grid)
  optionA: '#A5B4FC', // Periwinkle / Lavender
  optionAText: '#1E1B4B',
  optionB: '#FDBA74', // Peach / Orange
  optionBText: '#431407',
  optionC: '#5EEAD4', // Mint / Teal
  optionCText: '#042F2E',
  optionD: '#FDA4AF', // Coral / Pink
  optionDText: '#4C0519',
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  pill: 9999,
} as const;

export const Shadows = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  elevated: {
    shadowColor: '#2B5BF5',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 5,
  },
} as const;
