import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';
import { Button } from './ui';

interface ErrorMessageProps {
  message: string;
  title?: string;
  onRetry?: () => void;
  retryLabel?: string;
  variant?: 'inline' | 'card' | 'fullscreen';
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({
  message,
  title = 'Gagal memuat data',
  onRetry,
  retryLabel = 'Coba lagi',
  variant = 'card',
}) => {
  const { colors } = useTheme();

  if (variant === 'inline') {
    return (
      <View
        style={[
          styles.inline,
          { backgroundColor: colors.dangerFaded, borderColor: colors.danger },
        ]}
        accessibilityRole="alert"
      >
        <Icon name="alert-circle-outline" size={16} color={colors.dangerText} />
        <Text
          style={[
            Typography.caption,
            { color: colors.dangerText, flex: 1, marginLeft: Spacing.xs },
          ]}
        >
          {message}
        </Text>
        {onRetry ? (
          <TouchableOpacity
            onPress={onRetry}
            hitSlop={{ top: 10, bottom: 10, left: 8, right: 8 }}
            accessibilityRole="button"
          >
            <Text style={[Typography.buttonSmall, { color: colors.dangerText }]}>
              {retryLabel}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  }

  if (variant === 'fullscreen') {
    return (
      <View
        style={[styles.fullscreen, { backgroundColor: colors.background }]}
        accessibilityRole="alert"
      >
        <View style={[styles.fullIcon, { backgroundColor: colors.dangerFaded }]}>
          <Icon name="alert-circle-outline" size={32} color={colors.dangerText} />
        </View>
        <Text style={[Typography.h3, { color: colors.text, textAlign: 'center' }]}>
          {title}
        </Text>
        <Text
          style={[
            Typography.body2,
            {
              color: colors.textSecondary,
              textAlign: 'center',
              marginTop: Spacing.xs,
              marginBottom: Spacing.lg,
              maxWidth: 280,
            },
          ]}
        >
          {message}
        </Text>
        {onRetry ? (
          <Button title={retryLabel} icon="refresh" onPress={onRetry} />
        ) : null}
      </View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.dangerFaded, borderColor: colors.danger },
      ]}
      accessibilityRole="alert"
    >
      <View style={styles.cardRow}>
        <Icon
          name="alert-circle-outline"
          size={20}
          color={colors.dangerText}
          style={{ marginTop: 1 }}
        />
        <View style={styles.cardText}>
          <Text style={[Typography.subtitle2, { color: colors.dangerText }]}>
            {title}
          </Text>
          <Text style={[Typography.body2, { color: colors.dangerText, marginTop: 2 }]}>
            {message}
          </Text>
        </View>
      </View>
      {onRetry ? (
        <View style={styles.cardFooter}>
          <Button
            title={retryLabel}
            variant="danger"
            size="sm"
            icon="refresh"
            onPress={onRetry}
          />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    gap: Spacing.xs,
  },
  card: {
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.ms,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  cardText: {
    flex: 1,
  },
  cardFooter: {
    alignItems: 'flex-end',
  },
  fullscreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  fullIcon: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
});

export default ErrorMessage;
