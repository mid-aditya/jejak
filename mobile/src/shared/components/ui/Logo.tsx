import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useTheme } from '../../../config/ThemeContext';
import { BorderRadius, FontStyle } from '../../../config/theme';

// Crisp transparent PNGs composited directly from the official Jejak
// logo-color.svg and logo-white.svg assets (React Native <Image> does not
// decode inline-masked .svg files on Android).
const LOGO_COLOR = require('../../../assets/logo-color.png');
const LOGO_WHITE = require('../../../assets/logo-white.png');

interface LogoProps {
  variant?: 'auto' | 'color' | 'white' | 'badge';
  size?: number;
  showWordmark?: boolean;
  wordmarkColor?: string;
}

const Logo: React.FC<LogoProps> = ({
  variant = 'auto',
  size = 40,
  showWordmark = true,
  wordmarkColor,
}) => {
  const { colors, isDark } = useTheme();
  const useLightAsset =
    variant === 'white' || variant === 'badge' || (variant === 'auto' && isDark);

  const mark = (
    <Image
      source={useLightAsset ? LOGO_WHITE : LOGO_COLOR}
      style={{ width: size, height: size }}
      resizeMode="contain"
      accessibilityLabel="Logo Jejak"
    />
  );

  return (
    <View style={styles.row}>
      {variant === 'badge' ? (
        <View
          style={[
            styles.badgeBox,
            {
              width: size + 16,
              height: size + 16,
              borderRadius: BorderRadius.md,
              backgroundColor: colors.primaryBrand,
            },
          ]}
        >
          {mark}
        </View>
      ) : (
        mark
      )}
      {showWordmark && (
        <Text
          style={[
            styles.wordmark,
            {
              fontSize: Math.max(19, Math.round(size * 0.56)),
              color:
                wordmarkColor ??
                (variant === 'white' ? colors.heroText : colors.text),
            },
          ]}
        >
          Jejak
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  badgeBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  wordmark: {
    ...FontStyle.extraBold,
    letterSpacing: -0.6,
  },
});

export default Logo;
