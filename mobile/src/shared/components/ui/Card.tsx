import React from 'react';
import {
  View,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
  StyleProp,
  Text,
} from 'react-native';
import { useTheme } from '../../../config/ThemeContext';
import { BorderRadius, Shadows, Spacing, Typography } from '../../../config/theme';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  padded?: boolean;
  elevated?: boolean;
  accessibilityLabel?: string;
}

export const CardHeader: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={cardSub.header}>{children}</View>
);

export const CardTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { colors } = useTheme();
  return <Text style={[Typography.h4, { color: colors.text }]}>{children}</Text>;
};

export const CardDescription: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { colors } = useTheme();
  return <Text style={[Typography.body2, { color: colors.textSecondary }]}>{children}</Text>;
};

export const CardContent: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={cardSub.content}>{children}</View>
);

export const CardFooter: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <View style={cardSub.footer}>{children}</View>
);

// Flat ground-plane card with crisp 1px hairline border; set elevated only for
// floating map overlays or surfaces stacked above the main canvas.
const Card: React.FC<CardProps> = ({
  children,
  onPress,
  style,
  padded = true,
  elevated = false,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();
  const cardStyle = [
    styles.base,
    {
      backgroundColor: elevated ? colors.surfaceElevated : colors.surface,
      borderColor: colors.border,
    },
    padded && styles.padded,
    elevated && Shadows.md,
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity
        activeOpacity={0.78}
        onPress={onPress}
        style={cardStyle}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={cardStyle}>{children}</View>;
};

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  padded: {
    padding: Spacing.cardPadding,
  },
});

const cardSub = StyleSheet.create({
  header: { gap: 4, marginBottom: 8 },
  content: { gap: 8 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 },
});

export default Card;
