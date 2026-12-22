import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../config/ThemeContext';
import { BorderRadius, FontStyle } from '../../../config/theme';

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'outline'
  | 'success'
  | 'warning'
  | 'info'
  | 'destructive';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  icon?: string;
  style?: StyleProp<ViewStyle>;
}

// Technical stamp-shaped status badge (6px radius, never a glowing capsule).
const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'secondary',
  icon,
  style,
}) => {
  const { colors } = useTheme();

  const map: Record<BadgeVariant, { bg: string; fg: string; border: string }> = {
    default: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
    primary: { bg: colors.primaryFaded, fg: colors.primary, border: 'transparent' },
    secondary: { bg: colors.muted, fg: colors.textSecondary, border: 'transparent' },
    accent: { bg: colors.accentFaded, fg: colors.accentText, border: 'transparent' },
    outline: { bg: 'transparent', fg: colors.text, border: colors.borderStrong },
    success: { bg: colors.successFaded, fg: colors.successText, border: 'transparent' },
    warning: { bg: colors.warningFaded, fg: colors.warningText, border: 'transparent' },
    info: { bg: colors.infoFaded, fg: colors.infoText, border: 'transparent' },
    destructive: { bg: colors.dangerFaded, fg: colors.dangerText, border: 'transparent' },
  };

  const c = map[variant];

  return (
    <View
      style={[
        styles.base,
        { backgroundColor: c.bg, borderColor: c.border },
        style,
      ]}
    >
      {icon ? <Icon name={icon} size={12} color={c.fg} /> : null}
      <Text style={[styles.text, { color: c.fg }]} numberOfLines={1}>
        {children}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
  text: {
    ...FontStyle.semiBold,
    fontSize: 11,
    lineHeight: 14,
  },
});

export default Badge;
