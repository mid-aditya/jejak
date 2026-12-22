import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, FontStyle } from '../../config/theme';

export type BadgeLevel = 1 | 2 | 3;

interface BadgeProps {
  level: BadgeLevel;
  size?: 'small' | 'medium' | 'large';
  showLabel?: boolean;
  verified?: boolean;
}

const Badge: React.FC<BadgeProps> = ({
  level,
  size = 'medium',
  showLabel = true,
  verified = false,
}) => {
  const { colors } = useTheme();

  const configMap: Record<BadgeLevel, { label: string; color: string }> = {
    1: { label: 'Level 1', color: colors.badgeBronze },
    2: { label: 'Level 2', color: colors.badgeSilver },
    3: { label: 'Level 3', color: colors.badgeGold },
  };
  const config = configMap[level];
  const dims = {
    small: { box: 22, icon: 13, font: 10 },
    medium: { box: 30, icon: 16, font: 11 },
    large: { box: 40, icon: 20, font: 12 },
  }[size];

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.badge,
          {
            width: dims.box,
            height: dims.box,
            borderRadius: BorderRadius.xs,
            backgroundColor: config.color,
            borderWidth: verified ? 2 : 0,
            borderColor: verified ? colors.success : 'transparent',
          },
        ]}
      >
        <Icon
          name={verified ? 'check' : 'shield-check-outline'}
          size={dims.icon}
          color="#FFFFFF"
        />
      </View>
      {showLabel ? (
        <Text style={[styles.label, { fontSize: dims.font, color: colors.textSecondary }]}>
          {config.label}
        </Text>
      ) : null}
    </View>
  );
};

export const BadgeBronze: React.FC<Omit<BadgeProps, 'level'>> = (props) => (
  <Badge level={1} {...props} />
);
export const BadgeSilver: React.FC<Omit<BadgeProps, 'level'>> = (props) => (
  <Badge level={2} {...props} />
);
export const BadgeGold: React.FC<Omit<BadgeProps, 'level'>> = (props) => (
  <Badge level={3} {...props} />
);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 2,
  },
  badge: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    ...FontStyle.semiBold,
  },
});

export default Badge;
