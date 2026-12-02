/**
 * Design token DOLAN, disamakan dengan Dolan-cms (dashboard guru & smartboard):
 * tinta gelap + garis petak samar, aksen oranye, warna petak/tim A–D.
 * Sumber: Dolan-cms/client/src/styles/global.css & components/dashboard/dashboard.css.
 *
 * Nama key lama dipertahankan supaya layar yang sudah ada otomatis ikut tema baru.
 */

/** Warna mentah dari CMS. */
export const Palette = {
  ink: '#120F2B',
  inkSoft: '#17133A',
  surface: '#1D1943',
  surfaceRaised: '#27225A',
  text: '#F6F4FF',
  muted: 'rgba(246, 244, 255, 0.66)',
  faint: 'rgba(246, 244, 255, 0.4)',
  border: 'rgba(255, 255, 255, 0.1)',
  borderStrong: 'rgba(255, 255, 255, 0.2)',

  accent: '#F59E3B',
  accentHover: '#FFB45E',
  accentPressed: '#DE8526',
  accentSoft: 'rgba(245, 158, 59, 0.16)',
  onAccent: '#1B1335',

  tileA: '#8086F2',
  tileB: '#F2AD55',
  tileC: '#45C9AD',
  tileD: '#EE8FBF',
  tileBarn: '#F7D774',

  success: '#45C9AD',
  warning: '#F2AD55',
  danger: '#EF6B7B',
} as const;

export const Colors = {
  // Brand (aksen oranye DOLAN)
  primary: Palette.accent,
  primaryDark: Palette.accentPressed,
  primaryLight: Palette.accentSoft,
  onPrimary: Palette.onAccent,

  // Permukaan (gelap, sama dengan dashboard guru)
  background: Palette.ink,
  surface: Palette.surface,
  surfaceMuted: Palette.surfaceRaised,
  border: Palette.border,
  borderStrong: Palette.borderStrong,
  textPrimary: Palette.text,
  textSecondary: Palette.muted,
  textMuted: Palette.faint,

  // Status
  success: Palette.success,
  successLight: 'rgba(69, 201, 173, 0.16)',
  warning: Palette.warning,
  warningLight: 'rgba(242, 173, 85, 0.16)',
  danger: Palette.danger,
  dangerLight: 'rgba(239, 107, 123, 0.16)',
  orange: Palette.accent,
  orangePressed: Palette.accentPressed,

  // Arena (layar main), sama dengan smartboard
  arenaBg: Palette.ink,
  arenaSurface: Palette.surface,
  arenaSurfaceElevated: Palette.surfaceRaised,
  arenaBorder: Palette.borderStrong,
  arenaTextPrimary: Palette.text,
  arenaTextSecondary: Palette.muted,
  arenaAccentPurple: Palette.tileA,
  arenaMint: Palette.tileC,
  arenaMintText: Palette.ink,

  // Kartu opsi A–D = warna petak tim di smartboard
  optionA: Palette.tileA,
  optionAText: Palette.ink,
  optionB: Palette.tileB,
  optionBText: Palette.ink,
  optionC: Palette.tileC,
  optionCText: Palette.ink,
  optionD: Palette.tileD,
  optionDText: Palette.ink,

  // Petak & tim
  tileA: Palette.tileA,
  tileB: Palette.tileB,
  tileC: Palette.tileC,
  tileD: Palette.tileD,
  tileBarn: Palette.tileBarn,
} as const;

/** Font yang dimuat di app/_layout.tsx (sama dengan CMS). */
export const Fonts = {
  display: 'BricolageGrotesque_800ExtraBold',
  displaySemi: 'BricolageGrotesque_600SemiBold',
  body: 'PlusJakartaSans_400Regular',
  bodyMedium: 'PlusJakartaSans_500Medium',
  bodySemi: 'PlusJakartaSans_600SemiBold',
  bodyBold: 'PlusJakartaSans_700Bold',
  bodyExtra: 'PlusJakartaSans_800ExtraBold',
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
  sm: 12,
  md: 14,
  lg: 18,
  xl: 22,
  xxl: 26,
  pill: 9999,
} as const;

export const Shadows = {
  card: {
    shadowColor: '#050314',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 3,
  },
  elevated: {
    shadowColor: Palette.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 16,
    elevation: 6,
  },
} as const;
