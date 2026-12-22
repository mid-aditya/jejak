import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../config/ThemeContext';
import { BorderRadius, FontStyle, Spacing } from '../../../config/theme';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'destructive'
  | 'hero'
  | 'heroOutline'
  | 'default';

export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: string;
  iconRight?: string;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  testID?: string;
  accessibilityLabel?: string;
}

const SIZE_STYLES: Record<
  ButtonSize,
  { minHeight: number; px: number; fontSize: number; iconSize: number; hitSlop: number }
> = {
  sm: { minHeight: 38, px: 12, fontSize: 13, iconSize: 16, hitSlop: 4 },
  md: { minHeight: 44, px: 16, fontSize: 14, iconSize: 18, hitSlop: 0 },
  lg: { minHeight: 50, px: 20, fontSize: 15, iconSize: 19, hitSlop: 0 },
};

const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  textStyle,
  testID,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();
  const s = SIZE_STYLES[size];
  const isDisabled = disabled || loading || !onPress;

  const palette: Record<ButtonVariant, { bg: string; text: string; border: string }> = {
    default: { bg: colors.primary, text: colors.onPrimary, border: colors.primary },
    primary: { bg: colors.primary, text: colors.onPrimary, border: colors.primary },
    secondary: { bg: colors.muted, text: colors.text, border: colors.border },
    accent: { bg: colors.accent, text: colors.onAccent, border: colors.accent },
    outline: { bg: 'transparent', text: colors.text, border: colors.borderStrong },
    ghost: { bg: 'transparent', text: colors.primary, border: 'transparent' },
    danger: { bg: colors.sos, text: colors.onDanger, border: colors.sos },
    destructive: { bg: colors.sos, text: colors.onDanger, border: colors.sos },
    hero: { bg: colors.heroText, text: colors.primaryDark, border: colors.heroText },
    heroOutline: {
      bg: colors.heroSurface,
      text: colors.heroText,
      border: colors.heroSurfaceBorder,
    },
  };

  const v = palette[variant];

  return (
    <TouchableOpacity
      activeOpacity={0.78}
      onPress={onPress}
      disabled={isDisabled}
      testID={testID}
      hitSlop={
        s.hitSlop > 0
          ? { top: s.hitSlop, bottom: s.hitSlop, left: s.hitSlop, right: s.hitSlop }
          : undefined
      }
      style={[
        styles.base,
        {
          backgroundColor: v.bg,
          borderColor: v.border,
          minHeight: s.minHeight,
          paddingHorizontal: s.px,
          opacity: isDisabled ? 0.52 : 1,
        },
        fullWidth && styles.fullWidth,
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={v.text} size="small" />
      ) : (
        <>
          {icon ? <Icon name={icon} size={s.iconSize} color={v.text} /> : null}
          <Text
            style={[
              styles.text,
              { color: v.text, fontSize: s.fontSize },
              textStyle,
            ]}
            numberOfLines={1}
          >
            {title}
          </Text>
          {iconRight ? (
            <Icon name={iconRight} size={s.iconSize} color={v.text} />
          ) : null}
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: BorderRadius.sm,
    gap: Spacing.sm,
    paddingVertical: 10,
  },
  fullWidth: {
    width: '100%',
  },
  text: {
    ...FontStyle.bold,
    letterSpacing: 0.1,
  },
});

export default Button;
