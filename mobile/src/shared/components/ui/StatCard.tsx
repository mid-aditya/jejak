import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../config/ThemeContext';
import { FontStyle, Spacing, Typography } from '../../../config/theme';
import Card from './Card';

interface StatCardProps {
  value: string;
  label: string;
  icon?: string;
  color?: string;
  style?: StyleProp<ViewStyle>;
}

const StatCard: React.FC<StatCardProps> = ({
  value,
  label,
  icon,
  color,
  style,
}) => {
  const { colors } = useTheme();
  const iconColor = color ?? colors.primary;

  return (
    <Card padded style={[styles.card, style]}>
      <View style={styles.topRow}>
        <Text style={[Typography.caption, { color: colors.textSecondary, flex: 1 }]} numberOfLines={1}>
          {label}
        </Text>
        {icon ? <Icon name={icon} size={16} color={iconColor} /> : null}
      </View>
      <Text
        style={[styles.value, { color: colors.text }]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: Spacing.ms,
    gap: 6,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.xs,
  },
  value: {
    ...FontStyle.bold,
    fontSize: 17,
    lineHeight: 22,
    fontVariant: ['tabular-nums'],
  },
});

export default StatCard;
