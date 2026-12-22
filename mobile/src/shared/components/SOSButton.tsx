import React, { useRef, useCallback, useEffect, useState } from 'react';
import {
  TouchableOpacity,
  Text,
  View,
  Animated,
  StyleSheet,
  Vibration,
  Alert,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppDispatch, useAppSelector } from '../store';
import {
  triggerSOS,
  selectIsSOSActive,
  startSOSCountdown,
  decrementCountdown,
  clearSOSCountdown,
} from '../store/slices/emergencySlice';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, FontStyle, Shadows, Spacing, Typography } from '../../config/theme';
import { locationService } from '../services/location.service';

const SOS_HOLD_DURATION = 3000;
const COUNTDOWN_SECONDS = 5;

interface SOSButtonProps {
  onPress?: () => void;
  disabled?: boolean;
  variant?: 'floating' | 'pad';
  style?: StyleProp<ViewStyle>;
}

const SOSButton: React.FC<SOSButtonProps> = ({
  onPress,
  disabled = false,
  variant = 'floating',
  style,
}) => {
  const { colors, reduceMotion } = useTheme();
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  const isSOSActive = useAppSelector(selectIsSOSActive);
  const countdown = useAppSelector((s) => s.emergency.countdownSeconds);

  const [activating, setActivating] = useState(false);
  const [holding, setHolding] = useState(false);
  const active = isSOSActive || activating;

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const holdProgress = useRef(new Animated.Value(0)).current;
  const holdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const countdownTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const justTriggeredRef = useRef(false);

  useEffect(() => {
    if (active && !reduceMotion) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.12,
            duration: 750,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 750,
            useNativeDriver: true,
          }),
        ]),
      );
      pulse.start();
      return () => pulse.stop();
    }
    pulseAnim.setValue(1);
  }, [active, pulseAnim, reduceMotion]);

  useEffect(() => {
    return () => {
      if (holdTimer.current) clearTimeout(holdTimer.current);
      if (countdownTimer.current) clearInterval(countdownTimer.current);
    };
  }, []);

  const sendSOS = useCallback(() => {
    locationService
      .getCurrentPosition()
      .then((location) => {
        dispatch(
          triggerSOS({
            location,
            message: 'SOS darurat: saya membutuhkan bantuan.',
          }),
        );
        setActivating(false);
        navigation.navigate('SOS');
      })
      .catch(() => {
        dispatch(clearSOSCountdown());
        setActivating(false);
        Alert.alert(
          'Lokasi tidak tersedia',
          'Gagal membaca posisi GPS. Pastikan GPS aktif dan izin lokasi diberikan.',
          [{ text: 'OK' }],
        );
      });
  }, [dispatch, navigation]);

  const startCountdown = useCallback(() => {
    setActivating(true);
    dispatch(startSOSCountdown(COUNTDOWN_SECONDS));
    if (countdownTimer.current) clearInterval(countdownTimer.current);
    countdownTimer.current = setInterval(() => {
      dispatch(decrementCountdown());
    }, 1000);
  }, [dispatch]);

  useEffect(() => {
    if (activating && countdown > 0) {
      Vibration.vibrate(140);
    }
    if (activating && countdown === 0) {
      if (countdownTimer.current) {
        clearInterval(countdownTimer.current);
        countdownTimer.current = null;
      }
      locationService.requestPermissions().then((granted) => {
        if (granted) {
          sendSOS();
        } else {
          dispatch(clearSOSCountdown());
          setActivating(false);
          Alert.alert(
            'Izin lokasi diperlukan',
            'Aktifkan izin lokasi agar SOS dapat mengirim posisi Anda.',
            [{ text: 'OK' }],
          );
        }
      });
    }
  }, [countdown, activating, dispatch, sendSOS]);

  const cancelCountdown = useCallback(() => {
    if (countdownTimer.current) {
      clearInterval(countdownTimer.current);
      countdownTimer.current = null;
    }
    dispatch(clearSOSCountdown());
    setActivating(false);
  }, [dispatch]);

  const handlePressIn = useCallback(() => {
    if (disabled || isSOSActive || activating) return;
    justTriggeredRef.current = false;
    setHolding(true);
    Vibration.vibrate(60);

    Animated.timing(holdProgress, {
      toValue: 1,
      duration: SOS_HOLD_DURATION,
      useNativeDriver: false,
    }).start();

    holdTimer.current = setTimeout(() => {
      setHolding(false);
      justTriggeredRef.current = true;
      Vibration.vibrate([0, 100, 100, 200]);
      startCountdown();
    }, SOS_HOLD_DURATION);
  }, [disabled, isSOSActive, activating, holdProgress, startCountdown]);

  const handlePressOut = useCallback(() => {
    setHolding(false);
    if (justTriggeredRef.current) {
      setTimeout(() => {
        justTriggeredRef.current = false;
      }, 150);
    }
    if (holdTimer.current) {
      clearTimeout(holdTimer.current);
      holdTimer.current = null;
    }
    if (!isSOSActive) {
      Animated.timing(holdProgress, {
        toValue: 0,
        duration: 180,
        useNativeDriver: false,
      }).start();
    }
  }, [isSOSActive, holdProgress]);

  const handlePress = useCallback(() => {
    if (justTriggeredRef.current) {
      justTriggeredRef.current = false;
      return;
    }
    if (activating) {
      cancelCountdown();
      return;
    }
    if (isSOSActive) {
      navigation.navigate('SOS');
      return;
    }
    onPress?.();
  }, [activating, isSOSActive, cancelCountdown, navigation, onPress]);

  const holdWidth = holdProgress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  if (variant === 'pad') {
    return (
      <View style={[styles.padWrap, style]}>
        <View style={styles.padCircleOuter}>
          {active || holding ? (
            <Animated.View
              style={[
                styles.padRing,
                {
                  backgroundColor: colors.sosRing,
                  transform: [{ scale: active ? pulseAnim : 1.06 }],
                },
              ]}
            />
          ) : null}
          <TouchableOpacity
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            activeOpacity={0.88}
            disabled={disabled}
            style={[
              styles.padButton,
              {
                backgroundColor: active || holding ? colors.sosActive : colors.sos,
                borderColor: colors.onDanger,
              },
              Shadows.sos,
            ]}
            accessibilityRole="button"
            accessibilityLabel={
              activating
                ? `Batalkan hitung mundur SOS ${countdown} detik`
                : isSOSActive
                  ? 'SOS sedang aktif'
                  : 'Tahan 3 detik untuk mengirim sinyal SOS'
            }
          >
            <Icon
              name={activating ? 'close' : 'alarm-light'}
              size={34}
              color={colors.onDanger}
            />
            <Text style={[styles.padLabel, { color: colors.onDanger }]}>
              {activating ? String(countdown) : 'SOS'}
            </Text>
            <Text style={[styles.padSub, { color: colors.onDanger }]}>
              {activating
                ? 'Ketuk batal'
                : isSOSActive
                  ? 'Aktif'
                  : holding
                    ? 'Tahan terus...'
                    : 'Tahan 3 detik'}
            </Text>
          </TouchableOpacity>
        </View>

        <View
          style={[
            styles.padProgressTrack,
            { backgroundColor: colors.dangerFaded, borderColor: colors.border },
          ]}
        >
          <Animated.View
            style={[
              styles.padProgressFill,
              {
                backgroundColor: colors.sos,
                width: activating
                  ? `${((COUNTDOWN_SECONDS - countdown) / COUNTDOWN_SECONDS) * 100}%`
                  : holdWidth,
              },
            ]}
          />
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.floatingContainer, style]}>
      {activating && countdown > 0 ? (
        <View
          style={[
            styles.countdownPill,
            { backgroundColor: colors.sos },
            Shadows.md,
          ]}
        >
          <Text style={[Typography.caption, { color: colors.onDanger }]}>
            SOS {countdown}d (ketuk batal)
          </Text>
        </View>
      ) : null}

      <View style={styles.floatingBtnWrap}>
        {active || holding ? (
          <Animated.View
            style={[
              styles.floatingRing,
              {
                backgroundColor: colors.sosRing,
                transform: [{ scale: active ? pulseAnim : 1.08 }],
              },
            ]}
          />
        ) : null}
        <TouchableOpacity
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.86}
          disabled={disabled}
          style={[
            styles.floatingButton,
            {
              backgroundColor: active || holding ? colors.sosActive : colors.sos,
              opacity: disabled ? 0.5 : 1,
            },
            Shadows.sos,
          ]}
          accessibilityRole="button"
          accessibilityLabel={
            activating
              ? `Batalkan SOS dalam ${countdown} detik`
              : isSOSActive
                ? 'Buka status SOS aktif'
                : 'Tahan 3 detik untuk SOS'
          }
        >
          <Icon name="alarm-light" size={20} color={colors.onDanger} />
          <Text style={[styles.floatingLabel, { color: colors.onDanger }]}>
            {activating ? String(countdown) : 'SOS'}
          </Text>
        </TouchableOpacity>
      </View>

      {holding && !active ? (
        <View
          style={[
            styles.floatingTrack,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Animated.View
            style={[
              styles.floatingFill,
              { backgroundColor: colors.sos, width: holdWidth },
            ]}
          />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  floatingContainer: {
    position: 'absolute',
    bottom: Spacing.md,
    right: Spacing.md,
    alignItems: 'center',
    zIndex: 40,
  },
  floatingBtnWrap: {
    width: 58,
    height: 58,
    alignItems: 'center',
    justifyContent: 'center',
  },
  floatingRing: {
    position: 'absolute',
    width: 72,
    height: 72,
    borderRadius: 36,
  },
  floatingButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 1,
  },
  floatingLabel: {
    ...FontStyle.extraBold,
    fontSize: 12,
    lineHeight: 14,
    letterSpacing: 0.6,
  },
  floatingTrack: {
    width: 56,
    height: 4,
    borderRadius: 2,
    borderWidth: 0.5,
    marginTop: 6,
    overflow: 'hidden',
  },
  floatingFill: {
    height: '100%',
  },
  countdownPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.xs,
    marginBottom: 8,
  },
  padWrap: {
    alignItems: 'center',
    gap: Spacing.md,
  },
  padCircleOuter: {
    width: 172,
    height: 172,
    alignItems: 'center',
    justifyContent: 'center',
  },
  padRing: {
    position: 'absolute',
    width: 172,
    height: 172,
    borderRadius: 86,
  },
  padButton: {
    width: 144,
    height: 144,
    borderRadius: 72,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  padLabel: {
    ...FontStyle.extraBold,
    fontSize: 28,
    lineHeight: 32,
    letterSpacing: 1,
    fontVariant: ['tabular-nums'],
  },
  padSub: {
    ...FontStyle.semiBold,
    fontSize: 12,
    lineHeight: 16,
  },
  padProgressTrack: {
    width: 200,
    height: 6,
    borderRadius: 3,
    borderWidth: 1,
    overflow: 'hidden',
  },
  padProgressFill: {
    height: '100%',
  },
});

export default SOSButton;
