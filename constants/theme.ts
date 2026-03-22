// constants/theme.ts
// Muteero Church — Brand Design System

export const Colors = {
  // Primary brand — deep navy (presbyterian dignity)
  primary: '#0F3460',
  primaryLight: '#1A4A7A',
  primaryDark: '#091F3A',

  // Accent — warm gold (faith, warmth)
  accent: '#C9A84C',
  accentLight: '#E8C97A',
  accentDark: '#A07830',

  // Secondary — soft crimson (cross motif)
  secondary: '#B22222',
  secondaryLight: '#D44444',

  // Neutrals
  white: '#FFFFFF',
  background: '#F0F4F8',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2F7',
  border: '#DDE3EC',
  borderLight: '#EEF1F5',

  // Text
  textPrimary: '#0D1B2A',
  textSecondary: '#4A5568',
  textMuted: '#8A9BB0',
  textOnPrimary: '#FFFFFF',
  textOnAccent: '#0D1B2A',

  // Status
  success: '#2E7D50',
  successLight: '#EBF5EE',
  danger: '#C0392B',
  dangerLight: '#FDEDEC',
  warning: '#D4820A',
  warningLight: '#FEF9E7',
  info: '#1A6B9A',
  infoLight: '#EBF5FB',

  // Live badge
  live: '#E53E3E',
  liveLight: '#FEE2E2',

  // Bottom tab
  tabActive: '#0F3460',
  tabInactive: '#8A9BB0',
  tabBackground: '#FFFFFF',
} as const;

export const FontFamily = {
  heading: 'Georgia',
  body: 'System',
  mono: 'Courier',
} as const;

export const FontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 17,
  lg: 20,
  xl: 24,
  xxl: 28,
  xxxl: 34,
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  round: 999,
} as const;

export const Shadow = {
  sm: {
    shadowColor: '#0F3460',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#0F3460',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.10,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#0F3460',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 16,
    elevation: 8,
  },
} as const;

export const APP_NAME = 'Muteero Church';
export const CHURCH_FULL_NAME = 'PCEA Karen West Parish\nMuteero Church';
export const CHURCH_LOCATION = 'Karen West, Nairobi';