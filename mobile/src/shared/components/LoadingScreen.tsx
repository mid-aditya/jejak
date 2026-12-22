import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Animated,
  ActivityIndicator,
  StyleSheet,
  StatusBar,
} from 'react-native';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';
import { Logo, TopoPattern } from './ui';

interface LoadingScreenProps {
  message?: string;
  progress?: number;
  onFinish?: () => void;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({
  message = 'Memuat data Jejak...',
  progress,
  onFinish,
}) => {
  const { colors, reduceMotion } = useTheme();
  const fadeAnim = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const progressAnim = useRef(new Animated.Value(progress ?? 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      fadeAnim.setValue(1);
      return;
    }
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 380,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim, reduceMotion]);

  useEffect(() => {
    if (progress === undefined) return;
    if (reduceMotion) {
      progressAnim.setValue(progress);
    } else {
      Animated.timing(progressAnim, {
        toValue: progress,
        duration: 240,
        useNativeDriver: false,
      }).start();
    }
    if (progress >= 1 && onFinish) {
      const t = setTimeout(onFinish, 300);
      return () => clearTimeout(t);
    }
  }, [progress, progressAnim, onFinish, reduceMotion]);

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.heroBg }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.heroBg} />
      <TopoPattern stroke={colors.heroMuted} opacity={0.14} />

      <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
        <Logo variant="white" size={64} showWordmark={false} />
        <Text style={[Typography.h1, { color: colors.heroText, marginTop: Spacing.md }]}>
          Jejak
        </Text>
        <Text style={[Typography.body2, { color: colors.heroMuted, marginTop: 4 }]}>
          Pendakian gunung Indonesia
        </Text>

        {progress !== undefined ? (
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { backgroundColor: colors.heroSurfaceBorder }]}>
              <Animated.View
                style={[
                  styles.progressFill,
                  { backgroundColor: colors.heroText, width: progressWidth },
                ]}
              />
            </View>
            <Text style={[Typography.monoSm, { color: colors.heroMuted }]}>
              {Math.round(progress * 100)}%
            </Text>
          </View>
        ) : (
          <ActivityIndicator
            size="small"
            color={colors.heroText}
            style={styles.spinner}
          />
        )}

        <Text style={[Typography.caption, { color: colors.heroMuted, marginTop: Spacing.ms }]}>
          {message}
        </Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
    width: '100%',
    maxWidth: 320,
  },
  progressContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xl,
    gap: Spacing.sm,
  },
  progressBar: {
    flex: 1,
    height: 4,
    borderRadius: BorderRadius.xs,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.xs,
  },
  spinner: {
    marginTop: Spacing.xl,
  },
});

export default LoadingScreen;
