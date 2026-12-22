import React from 'react';
import { View, Text, Image, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../../config/ThemeContext';
import { FontStyle } from '../../../config/theme';

interface AvatarProps {
  name: string;
  uri?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
}

const getInitials = (name: string): string => {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

const Avatar: React.FC<AvatarProps> = ({ name, uri, size = 44, style }) => {
  const { colors } = useTheme();
  const initials = getInitials(name);
  const circle = { width: size, height: size, borderRadius: size / 2 };

  return (
    <View
      style={[
        styles.wrapper,
        circle,
        {
          backgroundColor: colors.primaryFaded,
          borderColor: colors.border,
        },
        style,
      ]}
      accessibilityLabel={`Foto profil ${name || 'pengguna'}`}
    >
      {uri ? (
        <Image source={{ uri }} style={[styles.image, circle]} resizeMode="cover" />
      ) : (
        <View style={[styles.placeholder, circle, { backgroundColor: colors.primaryFaded }]}>
          <Text
            style={[
              styles.initial,
              {
                fontSize: Math.round(size * (initials.length > 1 ? 0.36 : 0.42)),
                color: colors.primary,
              },
            ]}
          >
            {initials}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    overflow: 'hidden',
    borderWidth: 1,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initial: {
    ...FontStyle.bold,
    letterSpacing: 0.2,
  },
});

export default Avatar;
