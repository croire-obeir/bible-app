// src/theme/tokens.ts
// Raw design values only. No StyleSheet here.

export const colors = {
  white: '#FFFFFF',
  background: '#e9ecf0',
  cream: '#F8F3E7',
  headerBackground: '#c7ba9d',

  navy: '#0A2D55',
  navyDark: '#173456',
  navyMuted: '#233A59',
  gold: '#D4AF37',
  marone:'#7E0C0E',
  maroneTint: '#7E0C0E1A',     // pill background (10%)
  maroneBorder: '#7E0C0E33',   // card border (20%)
  cardBackground: '#fff',   // same cream as your home cards
  goldLight: '#F4D787',     // same gold as the tick in the audio chips
  navyTint: '#0A2D551A',
  maroneTint2:'#a254551a',
  maroneBorder2:'#7E0C0E33',
  textPrimary: '#0A2D55',
  textMuted: '#596170',

  overlay: {
    light: 'rgba(10, 45, 85, 0.30)',
    medium: 'rgba(10, 45, 85, 0.60)',
    strong: 'rgba(10, 45, 85, 0.95)',
  },
} as const;

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 14,
  xxl: 22,
  xxxl: 24,
} as const;

export const radius = {
  md: 16,
  lg: 18,
  xl: 24,
} as const;

export const fonts = {
  serif: 'Lora_400Regular',
  serifBold: 'Lora_700Bold',
  sans: 'Inter_400Regular',
  sansSemiBold: 'Inter_600SemiBold',
} as const;

export const layout = {
  headerHeight: 100,
  headerButtonSize: 32,
  screenPaddingHorizontal: 12,
} as const;
