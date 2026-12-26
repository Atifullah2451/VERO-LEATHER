import { Platform } from 'react-native';

export const Colors = {
  // Stitch VERO LEATHER Design Tokens
  warmIvory: '#F7F3EE',
  darkEspresso: '#2B1D16',
  espressoContainer: '#3D2D25',
  cognacTan: '#A8653C',
  cognacText: '#6F3812',
  mutedOlive: '#7A7D68',
  espressoTint: '#FFEDE6',
  cognacTint: '#FFEDE5',
  oliveTint: '#E2E5CC',
  oliveTintText: '#1A1D0E',
  surfaceCard: '#FEFCFA',
  surfaceLow: '#F4F0EB',
  surfaceHigh: '#E6E2DD',
  outline: '#807570',
  outlineVariant: '#D2C4BE',
  onSurfaceVariant: '#675C57',

  // Primary Visual Identity Roles (mapped cleanly across existing screens)
  charcoal: '#2B1D16',
  ivory: '#F7F3EE',
  olive: '#7A7D68',
  oliveSoft: '#E2E5CC',
  cognac: '#6F3812',
  cognacSoft: '#FFEDE5',
  stone: '#D2C4BE',
  stoneSoft: '#E6E2DD',
  white: '#FFFFFF',
  text: '#2B1D16',
  textSecondary: '#675C57',
  textMuted: '#807570',

  // Surface aliases
  paper: '#FEFCFA',
  surfaceMuted: '#F4F0EB',
  line: '#D2C4BE',

  // Semantic roles
  success: '#454836',
  warning: '#A8653C',
  danger: '#BA1A1A',
  dangerSoft: 'rgba(186, 26, 26, 0.08)',
  overlay: 'rgba(43, 29, 22, 0.45)',
  overlayDeep: 'rgba(43, 29, 22, 0.85)',

  // Backwards-compatible semantic aliases
  espresso: '#2B1D16',
  primary: '#2B1D16',
  primaryPressed: '#3D2D25',
  accent: '#A8653C',
  cream: '#F7F3EE',
  creamSoft: '#F4F0EB',
  sand: '#E6E2DD',
  beige: '#E6E2DD',
  border: '#D2C4BE',
  borderSoft: '#E6E2DD',
  muted: '#675C57',
  mutedLight: '#807570',
  ink: '#1A130F',
  clay: '#A8653C',
} as const;

export const Fonts = {
  serif: Platform.select({
    ios: 'Georgia',
    android: 'serif',
    default: 'Georgia',
  }),
  sans: Platform.select({
    ios: 'System',
    android: 'sans-serif',
    default: 'System',
  }),
  sansMedium: Platform.select({
    ios: 'System',
    android: 'sans-serif-medium',
    default: 'System',
  }),
} as const;

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
  huge: 44,
  section: 28,
  pageMargin: 20,
} as const;

export const Radius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const Typography = {
  wordmark: {
    fontFamily: Fonts.serif,
    fontSize: 20,
    lineHeight: 26,
    letterSpacing: 0.8,
    color: Colors.darkEspresso,
    fontWeight: '600' as const,
  },
  display: {
    fontFamily: Fonts.serif,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '600' as const,
    color: Colors.darkEspresso,
    letterSpacing: -0.25,
  },
  h1: {
    fontFamily: Fonts.serif,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '600' as const,
    color: Colors.darkEspresso,
    letterSpacing: -0.2,
  },
  h2: {
    fontFamily: Fonts.serif,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '600' as const,
    color: Colors.darkEspresso,
  },
  h3: {
    fontFamily: Fonts.sansMedium,
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600' as const,
    color: Colors.darkEspresso,
  },
  body: {
    fontFamily: Fonts.sans,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: '400' as const,
    color: Colors.darkEspresso,
  },
  bodyMuted: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 18,
    fontWeight: '400' as const,
    color: Colors.onSurfaceVariant,
  },
  caption: {
    fontFamily: Fonts.sans,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '400' as const,
    color: Colors.onSurfaceVariant,
  },
  eyebrow: {
    fontFamily: Fonts.sansMedium,
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '500' as const,
    color: Colors.mutedOlive,
    letterSpacing: 0.4,
  },
  button: {
    fontFamily: Fonts.sansMedium,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: '500' as const,
    letterSpacing: 0.2,
  },
} as const;

export const Shadows = {
  soft: {
    shadowColor: Colors.darkEspresso,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 2,
  },
  card: {
    shadowColor: Colors.darkEspresso,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
    elevation: 3,
  },
  nav: {
    shadowColor: Colors.darkEspresso,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 28,
    elevation: 10,
  },
} as const;
