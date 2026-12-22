import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';
import { Avatar, Badge as UIBadge } from './ui';
import type { BadgeLevel } from './Badge';
import type { SkillLevel } from '../store/slices/authSlice';
import { formatRelativeTime } from '../utils/formatters';

export interface ProfileCardProps {
  id: string;
  avatar?: string;
  fullName: string;
  verificationLevel: BadgeLevel;
  skillLevel: SkillLevel;
  bio?: string;
  lastActive?: string;
  onPress?: () => void;
  variant?: 'default' | 'compact' | 'horizontal';
}

const SKILL_LABELS: Record<SkillLevel, string> = {
  beginner: 'Pemula',
  intermediate: 'Menengah',
  advanced: 'Mahir',
  expert: 'Ahli',
};

const ProfileCard: React.FC<ProfileCardProps> = ({
  avatar,
  fullName,
  verificationLevel,
  skillLevel,
  bio,
  lastActive,
  onPress,
  variant = 'default',
}) => {
  const { colors } = useTheme();
  const isCompact = variant === 'compact';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isCompact && styles.compact,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={0.78}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      <Avatar name={fullName} uri={avatar} size={isCompact ? 40 : 52} />
      <View style={styles.info}>
        <Text style={[Typography.subtitle1, { color: colors.text }]} numberOfLines={1}>
          {fullName}
        </Text>
        <View style={styles.metaRow}>
          <UIBadge variant="primary">Level {verificationLevel}</UIBadge>
          <UIBadge variant="secondary">{SKILL_LABELS[skillLevel]}</UIBadge>
        </View>
        {!isCompact && bio ? (
          <Text
            style={[Typography.body2, { color: colors.textSecondary, marginTop: 4 }]}
            numberOfLines={2}
          >
            {bio}
          </Text>
        ) : null}
        {lastActive ? (
          <Text style={[Typography.caption, { color: colors.textTertiary, marginTop: 4 }]}>
            Aktif {formatRelativeTime(lastActive)}
          </Text>
        ) : null}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.ms,
  },
  compact: {
    alignItems: 'center',
    padding: Spacing.sm,
  },
  info: {
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginTop: 4,
    flexWrap: 'wrap',
  },
});

export default ProfileCard;
