import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../../config/theme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  transparent?: boolean;
  borderless?: boolean;
  includeTopInset?: boolean;
  style?: StyleProp<ViewStyle>;
}

const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  onBack,
  right,
  transparent = false,
  borderless = false,
  includeTopInset = true,
  style,
}) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: includeTopInset ? insets.top + Spacing.xs : Spacing.xs,
          backgroundColor: transparent ? 'transparent' : colors.surface,
          borderBottomWidth: transparent || borderless ? 0 : 1,
          borderBottomColor: colors.borderLight,
        },
        style,
      ]}
    >
      {onBack ? (
        <TouchableOpacity
          onPress={onBack}
          style={[
            styles.backBtn,
            transparent && { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
          ]}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Kembali"
        >
          <Icon name="arrow-left" size={22} color={colors.text} />
        </TouchableOpacity>
      ) : (
        <View style={styles.placeholder} />
      )}

      <View style={styles.titleWrap}>
        <Text
          style={[Typography.h4, { color: colors.text }]}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={[Typography.caption, { color: colors.textSecondary, marginTop: 1 }]}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      <View style={styles.rightWrap}>{right ?? <View style={styles.placeholder} />}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.ms,
    paddingBottom: Spacing.sm,
    minHeight: Spacing.headerHeight,
    gap: Spacing.sm,
  },
  backBtn: {
    width: Spacing.minTap,
    height: Spacing.minTap,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    width: Spacing.minTap,
    height: Spacing.minTap,
  },
  titleWrap: {
    flex: 1,
  },
  rightWrap: {
    minWidth: Spacing.minTap,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});

export default ScreenHeader;
