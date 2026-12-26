// Oria Quiet Luxury Design System Tokens (Strict)
export const Colors = {
  // Core palette
  background: '#F6F4EE', // Warm Cream — main app background
  surface: '#FFFFFF', // Cards, modals, sheets
  surfaceContainer: '#EFECE4', // Muted cream squares, inactive chips, desktop backdrop
  border: '#E5E2DA', // 1px subtle dividers and card borders
  obsidian: '#111111', // Primary buttons, active pills, active tab, headlines
  secondary: '#6B6860', // Subtitles, neighborhoods, metadata
  tertiary: '#9B978E', // Subtle hints, placeholders

  // Ambient sunrise gradient stops
  sunriseStart: '#FFDBC9',
  sunriseMid: '#FFD1B8',
  sunriseEnd: '#F6F4EE',

  // Tints & overlays
  oriaPickBg: 'rgba(255, 219, 201, 0.32)',
  backdrop: 'rgba(17, 17, 17, 0.28)',
  glassBg: 'rgba(246, 244, 238, 0.84)',
  glassBgLight: 'rgba(255, 255, 255, 0.82)',
  white: '#FFFFFF',
  black: '#111111',
  heartActive: '#111111',
} as const;

export const Fonts = {
  serif: 'Newsreader_400Regular',
  serifMedium: 'Newsreader_500Medium',
  sans: 'Inter_400Regular',
  sansMedium: 'Inter_500Medium',
  sansSemiBold: 'Inter_600SemiBold',
} as const;

export const Radii = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 9999,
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

export const Shadows = {
  soft: {
    shadowColor: '#111111',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  medium: {
    shadowColor: '#111111',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 6,
  },
  pin: {
    shadowColor: '#111111',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
} as const;
