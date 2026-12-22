import React, { useMemo } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppSelector } from '../store';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';

interface OfflineIndicatorProps {
  showQueueCount?: boolean;
}

const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({
  showQueueCount = true,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { isOnline, isSyncing, queue, syncStatus } = useAppSelector(
    (state) => state.offline,
  );

  const queueCount = queue.length;

  const statusConfig = useMemo(() => {
    if (isSyncing) {
      return {
        bg: colors.infoFaded,
        fg: colors.infoText,
        border: colors.info,
        icon: 'sync',
        text: 'Menyinkronkan data ke server...',
        show: true,
      };
    }
    if (!isOnline) {
      return {
        bg: colors.warningFaded,
        fg: colors.warningText,
        border: colors.warning,
        icon: 'wifi-off',
        text: 'Sedang offline. Perubahan disimpan di perangkat.',
        show: true,
      };
    }
    if (queueCount > 0) {
      return {
        bg: colors.accentFaded,
        fg: colors.accentText,
        border: colors.accent,
        icon: 'progress-clock',
        text: `${queueCount} perubahan menunggu sinkronisasi`,
        show: true,
      };
    }
    if (syncStatus === 'failed') {
      return {
        bg: colors.dangerFaded,
        fg: colors.dangerText,
        border: colors.danger,
        icon: 'alert-circle-outline',
        text: 'Sinkronisasi gagal. Akan dicoba ulang saat sinyal stabil.',
        show: true,
      };
    }
    return {
      bg: 'transparent',
      fg: colors.text,
      border: 'transparent',
      icon: '',
      text: '',
      show: false,
    };
  }, [isOnline, isSyncing, queueCount, syncStatus, colors]);

  if (!statusConfig.show) return null;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: statusConfig.bg,
          borderBottomColor: statusConfig.border,
          paddingTop: insets.top > 0 ? insets.top + 4 : 7,
        },
      ]}
      accessibilityRole="alert"
    >
      <Icon name={statusConfig.icon} size={15} color={statusConfig.fg} />
      <Text style={[Typography.caption, { color: statusConfig.fg, flex: 1 }]}>
        {statusConfig.text}
      </Text>
      {isSyncing ? (
        <ActivityIndicator size="small" color={statusConfig.fg} />
      ) : null}
      {showQueueCount && queueCount > 0 && !isSyncing ? (
        <View style={[styles.badge, { borderColor: statusConfig.fg }]}>
          <Text style={[Typography.monoSm, { color: statusConfig.fg }]}>
            {queueCount}
          </Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 7,
    paddingHorizontal: Spacing.md,
    borderBottomWidth: 1,
    gap: Spacing.sm,
    zIndex: 100,
  },
  badge: {
    borderWidth: 1,
    borderRadius: BorderRadius.xs,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
});

export default OfflineIndicator;
