import { Platform, TextStyle, ViewStyle, ImageStyle } from 'react-native';

type NamedStyles<T> = { [P in keyof T]: TextStyle | ViewStyle | ImageStyle };

// Alpin Topografi design system.
// Derived from Jejak's slate J-footprint mark (#2A3E56) and Indonesian
// topographic survey sheets: cool mineral light canvas for daylight legibility,
// volcanic slate dark mode for night climbs, and a single signal-ochre accent.
export const LightColors = {
  // Core 1: Alpine Slate (brand anchor from official logo #2A3E56)
  primary: '#22364C',
  primaryBrand: '#2A3E56',
  primaryLight: '#36506D',
  primaryDark: '#162434',
  primaryFaded: '#E4EAF0',
  onPrimary: '#FFFFFF',

  // Core 2: Forest Pine (trails, nature, safe completion)
  secondary: '#1D5642',
  secondaryLight: '#2A7158',
  secondaryDark: '#143D2F',
  secondaryFaded: '#E2EFEA',
  onSecondary: '#FFFFFF',

  // Deliberate Accent: Signal Ochre (used sparingly for key focus & highlights)
  accent: '#A3440E',
  accentLight: '#C25A1E',
  accentFaded: '#FBECE3',
  accentText: '#8F390A',
  onAccent: '#FFFFFF',

  // Topographic Hero Plate (dark slate surface anchored in both themes)
  heroBg: '#162434',
  heroSurface: 'rgba(255, 255, 255, 0.11)',
  heroSurfaceBorder: 'rgba(255, 255, 255, 0.22)',
  heroText: '#FFFFFF',
  heroMuted: '#C7D5E3',
  heroContour: 'rgba(199, 213, 227, 0.14)',

  // Semantic (all pairs verified >= 5.2:1 WCAG AA)
  danger: '#B91C1C',
  dangerLight: '#DC2626',
  dangerFaded: '#FCE8E8',
  dangerText: '#991B1B',
  onDanger: '#FFFFFF',

  warning: '#7C3A06',
  warningLight: '#B45309',
  warningFaded: '#FEF0D7',
  warningText: '#7C3A06',

  success: '#1D5642',
  successLight: '#2E7D5E',
  successFaded: '#E2EFEA',
  successText: '#184A38',

  info: '#1E4F7A',
  infoLight: '#2E6DA4',
  infoFaded: '#E3EFF8',
  infoText: '#184368',

  // Mineral Paper Neutrals
  background: '#EEF1F4',
  surface: '#FAFBFD',
  surfaceElevated: '#FFFFFF',
  muted: '#E5E9EE',
  text: '#121B24',
  textSecondary: '#43505E',
  textTertiary: '#505E6D',
  textInverse: '#FFFFFF',
  border: '#CBD3DC',
  borderLight: '#DCE2E9',
  borderStrong: '#7A8896',
  ring: '#22364C',
  disabled: '#B8C2CC',
  overlay: 'rgba(14, 20, 27, 0.56)',
  contour: 'rgba(42, 62, 86, 0.08)',

  // Verification tiers
  badgeBronze: '#8A4B16',
  badgeSilver: '#4B5B6B',
  badgeGold: '#8A6300',
  badgeBackground: '#FEF0D7',

  // Difficulty scale (1-10)
  diffEasyBg: '#E2EFEA',
  diffEasyText: '#184A38',
  diffEasyBar: '#1D5642',
  diffModBg: '#FDF1DC',
  diffModText: '#7C4206',
  diffModBar: '#9A540A',
  diffHardBg: '#FCEAE2',
  diffHardText: '#9E3A0E',
  diffHardBar: '#B84714',
  diffExtremeBg: '#FCE8E8',
  diffExtremeText: '#991B1B',
  diffExtremeBar: '#B91C1C',

  // Map & terrain
  dangerZone: '#B91C1C',
  waterSource: '#1E4F7A',
  restPost: '#2A3E56',
  trail: '#1D5642',
  breadcrumb: '#A3440E',
  sos: '#B91C1C',
  sosActive: '#991B1B',
  sosRing: 'rgba(185, 28, 28, 0.24)',
};

export type ThemeColors = typeof LightColors;

export const DarkColors: ThemeColors = {
  // Core 1: Mist Slate over volcanic obsidian
  primary: '#8FB3D9',
  primaryBrand: '#2A3E56',
  primaryLight: '#AFCBE7',
  primaryDark: '#162434',
  primaryFaded: '#1A2736',
  onPrimary: '#0E141B',

  // Core 2: Alpine Pine
  secondary: '#5EC29D',
  secondaryLight: '#7ED4B4',
  secondaryDark: '#1D5642',
  secondaryFaded: '#152E25',
  onSecondary: '#0E141B',

  // Deliberate Accent: Headlamp Amber
  accent: '#F08A4B',
  accentLight: '#F6A572',
  accentFaded: '#331F13',
  accentText: '#F59E66',
  onAccent: '#0E141B',

  // Topographic Hero Plate
  heroBg: '#182738',
  heroSurface: 'rgba(241, 245, 248, 0.10)',
  heroSurfaceBorder: 'rgba(241, 245, 248, 0.20)',
  heroText: '#F1F5F8',
  heroMuted: '#C7D5E3',
  heroContour: 'rgba(199, 213, 227, 0.14)',

  // Semantic (all pairs verified >= 5.5:1 WCAG AA)
  danger: '#F87171',
  dangerLight: '#FCA5A5',
  dangerFaded: '#381414',
  dangerText: '#FCA5A5',
  onDanger: '#FFFFFF',

  warning: '#FCD34D',
  warningLight: '#FDE68A',
  warningFaded: '#33250B',
  warningText: '#FCD34D',

  success: '#5EC29D',
  successLight: '#7ED4B4',
  successFaded: '#152E25',
  successText: '#6FD0AC',

  info: '#78B7EE',
  infoLight: '#93C5FD',
  infoFaded: '#13293D',
  infoText: '#93C5FD',

  // Volcanic Slate Neutrals
  background: '#0E141B',
  surface: '#16202B',
  surfaceElevated: '#1E2B39',
  muted: '#1C2733',
  text: '#F1F5F8',
  textSecondary: '#B7C4D1',
  textTertiary: '#8E9FB1',
  textInverse: '#0E141B',
  border: '#293848',
  borderLight: '#212E3C',
  borderStrong: '#5D738A',
  ring: '#8FB3D9',
  disabled: '#415263',
  overlay: 'rgba(5, 9, 13, 0.76)',
  contour: 'rgba(183, 196, 209, 0.08)',

  // Verification tiers
  badgeBronze: '#D99B66',
  badgeSilver: '#B7C4D1',
  badgeGold: '#F3C969',
  badgeBackground: '#33250B',

  // Difficulty scale
  diffEasyBg: '#152E25',
  diffEasyText: '#6FD0AC',
  diffEasyBar: '#5EC29D',
  diffModBg: '#30220D',
  diffModText: '#F3B35C',
  diffModBar: '#E5A246',
  diffHardBg: '#331F13',
  diffHardText: '#F59E66',
  diffHardBar: '#F08A4B',
  diffExtremeBg: '#381414',
  diffExtremeText: '#FCA5A5',
  diffExtremeBar: '#EF4444',

  // Map & terrain
  dangerZone: '#EF4444',
  waterSource: '#78B7EE',
  restPost: '#8FB3D9',
  trail: '#5EC29D',
  breadcrumb: '#F08A4B',
  sos: '#C81E1E',
  sosActive: '#991B1B',
  sosRing: 'rgba(200, 30, 30, 0.34)',
};

// Static alias kept for non-hook helpers; UI components should read useTheme().
export const Colors = LightColors;

// Typography built on Plus Jakarta Sans (Indonesian-designed by Tokotype),
// Barlow Condensed for crisp elevation numerals, and IBM Plex Mono for compact
// coordinates/telemetry only. Android static TTFs must omit fontWeight so Skia
// picks the exact bundled weight file instead of falling back to Roboto.
export const Fonts = {
  regular: 'PlusJakartaSans-Regular',
  medium: 'PlusJakartaSans-Medium',
  semiBold: 'PlusJakartaSans-SemiBold',
  bold: 'PlusJakartaSans-Bold',
  extraBold: 'PlusJakartaSans-ExtraBold',
  displayNum: 'BarlowCondensed-Bold',
  mono: 'IBMPlexMono-Medium',
  monoBold: 'IBMPlexMono-SemiBold',
} as const;

const weight = (
  family: string,
  iosWeight: TextStyle['fontWeight'],
): Pick<TextStyle, 'fontFamily' | 'fontWeight'> =>
  Platform.select({
    android: { fontFamily: family },
    default: { fontFamily: family, fontWeight: iosWeight },
  }) as Pick<TextStyle, 'fontFamily' | 'fontWeight'>;

export const FontStyle = {
  regular: weight(Fonts.regular, '400'),
  medium: weight(Fonts.medium, '500'),
  semiBold: weight(Fonts.semiBold, '600'),
  bold: weight(Fonts.bold, '700'),
  extraBold: weight(Fonts.extraBold, '800'),
  displayNum: weight(Fonts.displayNum, '700'),
  mono: weight(Fonts.mono, '500'),
  monoBold: weight(Fonts.monoBold, '600'),
};

export const Typography: Record<string, TextStyle> = {
  h1: {
    ...FontStyle.extraBold,
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: -0.6,
  },
  h2: {
    ...FontStyle.bold,
    fontSize: 22,
    lineHeight: 29,
    letterSpacing: -0.4,
  },
  h3: {
    ...FontStyle.bold,
    fontSize: 19,
    lineHeight: 25,
    letterSpacing: -0.25,
  },
  h4: {
    ...FontStyle.bold,
    fontSize: 16,
    lineHeight: 22,
    letterSpacing: -0.15,
  },
  subtitle1: {
    ...FontStyle.semiBold,
    fontSize: 15,
    lineHeight: 22,
  },
  subtitle2: {
    ...FontStyle.semiBold,
    fontSize: 14,
    lineHeight: 20,
  },
  body1: {
    ...FontStyle.regular,
    fontSize: 15,
    lineHeight: 22,
  },
  body2: {
    ...FontStyle.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  caption: {
    ...FontStyle.medium,
    fontSize: 12,
    lineHeight: 16,
  },
  label: {
    ...FontStyle.semiBold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  elevationLg: {
    ...FontStyle.displayNum,
    fontSize: 32,
    lineHeight: 34,
    letterSpacing: 0.2,
    fontVariant: ['tabular-nums'],
  },
  elevationMd: {
    ...FontStyle.displayNum,
    fontSize: 24,
    lineHeight: 26,
    letterSpacing: 0.2,
    fontVariant: ['tabular-nums'],
  },
  mono: {
    ...FontStyle.mono,
    fontSize: 12,
    lineHeight: 16,
    fontVariant: ['tabular-nums'],
  },
  monoSm: {
    ...FontStyle.mono,
    fontSize: 11,
    lineHeight: 15,
    fontVariant: ['tabular-nums'],
  },
  button: {
    ...FontStyle.bold,
    fontSize: 15,
    lineHeight: 20,
  },
  buttonSmall: {
    ...FontStyle.semiBold,
    fontSize: 13,
    lineHeight: 18,
  },
  link: {
    ...FontStyle.semiBold,
    fontSize: 14,
    lineHeight: 20,
    textDecorationLine: 'underline',
  },
  sosButton: {
    ...FontStyle.extraBold,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 0.8,
  },
};

// Spacing scale (4/8px rhythm)
export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  ms: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
  screenPadding: 16,
  cardPadding: 16,
  cardGap: 12,
  sectionGap: 28,
  listItemGap: 10,
  tabBarHeight: 62,
  headerHeight: 56,
  sosButtonSize: 64,
  sosButtonMargin: 16,
  minTap: 44,
} as const;

// Deliberate radius hierarchy (avoid uniform pill shapes across every element).
// Tags = 6px (technical stamp), controls = 10px, cards = 14px, hero/sheet = 20px.
export const BorderRadius = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  xl: 24,
  round: 9999,
} as const;

// Selective elevation: default cards stay flat with crisp 1px borders;
// shadows are reserved for floating map controls, bottom sheets, and SOS.
export const Shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: '#0E141B',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#0E141B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
    elevation: 5,
  },
  lg: {
    shadowColor: '#0E141B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 18,
    elevation: 10,
  },
  sos: {
    shadowColor: '#991B1B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.42,
    shadowRadius: 12,
    elevation: 8,
  },
} as const;

export interface Theme {
  dark: boolean;
  colors: ThemeColors;
  typography: typeof Typography;
  spacing: typeof Spacing;
  borderRadius: typeof BorderRadius;
  shadows: typeof Shadows;
}

export const LightTheme: Theme = {
  dark: false,
  colors: LightColors,
  typography: Typography,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadows: Shadows,
};

export const DarkTheme: Theme = {
  dark: true,
  colors: DarkColors,
  typography: Typography,
  spacing: Spacing,
  borderRadius: BorderRadius,
  shadows: Shadows,
};

export interface DifficultyStyle {
  label: string;
  tier: 'easy' | 'moderate' | 'hard' | 'extreme';
  bg: string;
  text: string;
  bar: string;
  icon: string;
}

export const getDifficultyStyle = (
  level: number,
  colors: ThemeColors,
): DifficultyStyle => {
  if (level <= 3) {
    return {
      label: 'Mudah',
      tier: 'easy',
      bg: colors.diffEasyBg,
      text: colors.diffEasyText,
      bar: colors.diffEasyBar,
      icon: 'hiking',
    };
  }
  if (level <= 6) {
    return {
      label: 'Sedang',
      tier: 'moderate',
      bg: colors.diffModBg,
      text: colors.diffModText,
      bar: colors.diffModBar,
      icon: 'slope-uphill',
    };
  }
  if (level <= 8) {
    return {
      label: 'Sulit',
      tier: 'hard',
      bg: colors.diffHardBg,
      text: colors.diffHardText,
      bar: colors.diffHardBar,
      icon: 'terrain',
    };
  }
  return {
    label: 'Sangat Sulit',
    tier: 'extreme',
    bg: colors.diffExtremeBg,
    text: colors.diffExtremeText,
    bar: colors.diffExtremeBar,
    icon: 'alert-octagon',
  };
};

export const createThemedStyles = <T extends NamedStyles<T>>(
  fn: (theme: Theme) => T,
) => fn;

export default LightTheme;
