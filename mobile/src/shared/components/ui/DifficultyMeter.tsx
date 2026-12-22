import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../config/ThemeContext';
import {
  BorderRadius,
  FontStyle,
  getDifficultyStyle,
  Spacing,
} from '../../../config/theme';

interface DifficultyMeterProps {
  level: number;
  variant?: 'badge' | 'meter' | 'full';
  style?: StyleProp<ViewStyle>;
}

const TOTAL_TICKS = 10;

// Clinometer-style difficulty indicator: always pairs color with text label
// and tick geometry so meaning never depends on hue alone.
const DifficultyMeter: React.FC<DifficultyMeterProps> = ({
  level,
  variant = 'meter',
  style,
}) => {
  const { colors } = useTheme();
  const clamped = Math.max(1, Math.min(TOTAL_TICKS, Math.round(level)));
  const info = getDifficultyStyle(clamped, colors);

  if (variant === 'badge') {
    return (
      <View
        style={[
          styles.badge,
          { backgroundColor: info.bg },
          style,
        ]}
        accessibilityLabel={`Tingkat kesulitan ${info.label}, ${clamped} dari 10`}
      >
        <Icon name={info.icon} size={13} color={info.text} />
        <Text style={[styles.badgeText, { color: info.text }]}>
          {info.label} {clamped}/10
        </Text>
      </View>
    );
  }

  return (
    <View
      style={[styles.meterWrap, style]}
      accessibilityLabel={`Tingkat kesulitan ${info.label}, ${clamped} dari 10`}
    >
      <View style={styles.meterHeader}>
        <View style={styles.labelRow}>
          {variant === 'full' && (
            <Icon name={info.icon} size={14} color={info.text} />
          )}
          <Text style={[styles.meterLabel, { color: info.text }]}>
            {info.label}
          </Text>
        </View>
        <Text style={[styles.meterScore, { color: colors.textSecondary }]}>
          {clamped}/10
        </Text>
      </View>
      <View style={styles.ticksRow}>
        {Array.from({ length: TOTAL_TICKS }).map((_, idx) => {
          const active = idx < clamped;
          return (
            <View
              key={idx}
              style={[
                styles.tick,
                variant === 'full' && styles.tickTall,
                { backgroundColor: active ? info.bar : colors.borderLight },
              ]}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 5,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
  },
  badgeText: {
    ...FontStyle.semiBold,
    fontSize: 11,
    lineHeight: 14,
  },
  meterWrap: {
    gap: 4,
  },
  meterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  meterLabel: {
    ...FontStyle.semiBold,
    fontSize: 12,
    lineHeight: 16,
  },
  meterScore: {
    ...FontStyle.mono,
    fontSize: 11,
    lineHeight: 14,
  },
  ticksRow: {
    flexDirection: 'row',
    gap: 3,
  },
  tick: {
    flex: 1,
    minWidth: 7,
    height: 4,
    borderRadius: 1.5,
  },
  tickTall: {
    height: 6,
    borderRadius: 2,
  },
});

export default DifficultyMeter;
