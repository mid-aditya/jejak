import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  TextInputProps,
  StyleProp,
  ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../../config/ThemeContext';
import { BorderRadius, FontStyle, Spacing, Typography } from '../../../config/theme';

interface InputProps extends Omit<TextInputProps, 'style'> {
  label?: string;
  description?: string;
  icon?: string;
  error?: string;
  containerStyle?: StyleProp<ViewStyle>;
  wrapperStyle?: StyleProp<ViewStyle>;
}

const Input: React.FC<InputProps> = ({
  label,
  description,
  icon,
  error,
  secureTextEntry,
  containerStyle,
  wrapperStyle,
  editable = true,
  multiline = false,
  onFocus,
  onBlur,
  ...rest
}) => {
  const { colors } = useTheme();
  const [hidden, setHidden] = useState(true);
  const [focused, setFocused] = useState(false);
  const isSecure = Boolean(secureTextEntry);

  const borderColor = error
    ? colors.danger
    : focused
      ? colors.ring
      : colors.borderStrong;

  return (
    <View style={[styles.group, wrapperStyle]}>
      {label ? (
        <Text style={[Typography.label, { color: colors.text }]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.container,
          multiline && styles.containerMultiline,
          {
            backgroundColor: editable ? colors.surface : colors.muted,
            borderColor,
            borderWidth: focused || error ? 1.5 : 1,
            opacity: editable ? 1 : 0.72,
          },
          containerStyle,
        ]}
      >
        {icon ? (
          <Icon
            name={icon}
            size={19}
            color={error ? colors.danger : focused ? colors.primary : colors.textTertiary}
            style={multiline ? styles.iconTop : undefined}
          />
        ) : null}
        <TextInput
          {...rest}
          multiline={multiline}
          style={[
            styles.input,
            multiline && styles.inputMultiline,
            { color: colors.text },
          ]}
          placeholderTextColor={colors.textTertiary}
          secureTextEntry={isSecure && hidden}
          editable={editable}
          accessibilityLabel={rest.accessibilityLabel ?? label}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
        />
        {isSecure ? (
          <TouchableOpacity
            onPress={() => setHidden((v) => !v)}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Tampilkan password' : 'Sembunyikan password'}
          >
            <Icon
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        ) : null}
      </View>
      {description && !error ? (
        <Text style={[Typography.caption, { color: colors.textSecondary }]}>
          {description}
        </Text>
      ) : null}
      {error ? (
        <View style={styles.errorRow}>
          <Icon name="alert-circle-outline" size={14} color={colors.dangerText} />
          <Text style={[styles.errorText, { color: colors.dangerText }]}>{error}</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  group: {
    gap: 6,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BorderRadius.sm,
    paddingHorizontal: 12,
    minHeight: 48,
    gap: 10,
  },
  containerMultiline: {
    alignItems: 'flex-start',
    paddingVertical: 12,
    minHeight: 88,
  },
  iconTop: {
    marginTop: 2,
  },
  input: {
    ...FontStyle.regular,
    flex: 1,
    fontSize: 15,
    lineHeight: 20,
    paddingVertical: 8,
  },
  inputMultiline: {
    minHeight: 62,
    textAlignVertical: 'top',
    paddingVertical: 0,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  errorText: {
    ...FontStyle.medium,
    fontSize: 12,
    lineHeight: 16,
    flex: 1,
  },
});

export default Input;
