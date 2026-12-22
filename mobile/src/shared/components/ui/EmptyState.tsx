import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../../config/theme';
import Button from './Button';

interface EmptyStateProps {
  icon?: string;
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}

const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'compass-outline',
  title,
  message,
  actionLabel,
  onAction,
  compact = false,
  style,
}) => {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.container,
        compact && styles.compact,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.iconBox,
          compact && styles.iconBoxCompact,
          { backgroundColor: colors.muted, borderColor: colors.borderLight },
        ]}
      >
        <Icon
          name={icon}
          size={compact ? 22 : 28}
          color={colors.textSecondary}
        />
      </View>
      <Text style={[Typography.subtitle1, { color: colors.text, textAlign: 'center' }]}>
        {title}
      </Text>
      {message ? (
        <Text
          style={[
            Typography.body2,
            {
              color: colors.textSecondary,
              textAlign: 'center',
              marginTop: 4,
              maxWidth: 280,
            },
          ]}
        >
          {message}
        </Text>
      ) : null}
      {actionLabel && onAction ? (
        <Button
          title={actionLabel}
          onPress={onAction}
          variant="outline"
          size="sm"
          style={styles.action}
        />
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
  },
  compact: {
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing.md,
  },
  iconBox: {
    width: 56,
    height: 56,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.ms,
  },
  iconBoxCompact: {
    width: 44,
    height: 44,
    marginBottom: Spacing.sm,
  },
  action: {
    marginTop: Spacing.md,
  },
});

export default EmptyState;
