import React from 'react';
import { TouchableOpacity, Text, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../config/ThemeContext';
import { BorderRadius, FontStyle, Shadows } from '../../../config/theme';

interface ChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
  icon?: string;
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
}

const Chip: React.FC<ChipProps> = ({
  label,
  active = false,
  onPress,
  icon,
  elevated = false,
  style,
}) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      hitSlop={{ top: 4, bottom: 4, left: 2, right: 2 }}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={label}
      style={[
        styles.base,
        {
          backgroundColor: active
            ? colors.primary
            : elevated
              ? colors.surfaceElevated
              : colors.surface,
          borderColor: active ? colors.primary : colors.borderStrong,
        },
        elevated && !active && Shadows.sm,
        style,
      ]}
    >
      {icon ? (
        <Icon
          name={icon}
          size={15}
          color={active ? colors.onPrimary : colors.textSecondary}
        />
      ) : null}
      <Text
        style={[
          styles.label,
          active ? FontStyle.bold : FontStyle.medium,
          { color: active ? colors.onPrimary : colors.text },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 38,
    paddingVertical: 7,
    paddingHorizontal: 13,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  label: {
    fontSize: 13,
    lineHeight: 17,
  },
});

export default Chip;
