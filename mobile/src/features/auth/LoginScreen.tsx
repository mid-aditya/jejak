import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppDispatch, useAppSelector } from '../../shared/store';
import { loginUser } from '../../shared/store/slices/authSlice';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';
import { validateEmail, validatePassword } from '../../shared/utils/validators';
import ErrorMessage from '../../shared/components/ErrorMessage';
import { Button, Card, Input, Logo, TopoPattern } from '../../shared/components/ui';
import type { AuthScreenProps } from '../../navigation/types';

type Props = AuthScreenProps<'Login'>;

const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { isLoading, error } = useAppSelector((s) => s.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const handleEmailChange = useCallback(
    (text: string) => {
      setEmail(text);
      if (emailError) setEmailError('');
    },
    [emailError],
  );

  const handlePasswordChange = useCallback(
    (text: string) => {
      setPassword(text);
      if (passwordError) setPasswordError('');
    },
    [passwordError],
  );

  const validate = useCallback((): boolean => {
    const emailResult = validateEmail(email);
    const passwordResult = validatePassword(password);
    setEmailError(emailResult.isValid ? '' : emailResult.message);
    setPasswordError(passwordResult.isValid ? '' : passwordResult.message);
    return emailResult.isValid && passwordResult.isValid;
  }, [email, password]);

  const handleLogin = useCallback(async () => {
    if (!validate()) return;
    try {
      await dispatch(loginUser({ email, password })).unwrap();
    } catch (err: any) {
      Alert.alert('Login gagal', err || 'Terjadi kesalahan saat masuk.');
    }
  }, [dispatch, email, password, validate]);

  const isFormValid = useMemo(
    () => email.trim().length > 0 && password.length > 0,
    [email, password],
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {isFocused ? (
        <StatusBar barStyle="light-content" backgroundColor={colors.heroBg} />
      ) : null}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.flex}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { paddingBottom: Math.max(insets.bottom, Spacing.lg) + Spacing.md },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Topographic Brand Header */}
          <View
            style={[
              styles.hero,
              {
                backgroundColor: colors.heroBg,
                paddingTop: insets.top + Spacing.xl,
              },
            ]}
          >
            <TopoPattern stroke={colors.heroMuted} opacity={0.18} />
            <Logo variant="white" size={50} showWordmark={false} />
            <Text style={[Typography.h1, { color: colors.heroText, marginTop: Spacing.md }]}>
              Jejak
            </Text>
            <Text style={[Typography.body2, { color: colors.heroMuted, marginTop: 4 }]}>
              Masuk ke akun Anda
            </Text>
          </View>

          <View style={styles.body}>
            <Card style={styles.formCard}>
              <Input
                testID="login-email"
                label="Email"
                icon="email-outline"
                error={emailError || undefined}
                placeholder="nama@email.com"
                value={email}
                onChangeText={handleEmailChange}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                returnKeyType="next"
              />

              <Input
                testID="login-password"
                label="Password"
                icon="lock-outline"
                error={passwordError || undefined}
                placeholder="Masukkan password"
                value={password}
                onChangeText={handlePasswordChange}
                secureTextEntry
                returnKeyType="done"
                onSubmitEditing={handleLogin}
              />

              <TouchableOpacity
                style={styles.forgotWrap}
                onPress={() => navigation.navigate('ForgotPassword', { email })}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 4 }}
                accessibilityRole="button"
              >
                <Text style={[Typography.buttonSmall, { color: colors.primary }]}>
                  Lupa password?
                </Text>
              </TouchableOpacity>

              {error ? <ErrorMessage message={error} variant="card" /> : null}

              <Button
                testID="login-submit"
                title="Masuk"
                onPress={handleLogin}
                loading={isLoading}
                disabled={!isFormValid}
                size="lg"
                fullWidth
              />
            </Card>

            {/* TODO: Wire @react-native-google-signin and POST /auth/social-login */}
            <View
              style={[
                styles.googleDisabled,
                {
                  backgroundColor: colors.muted,
                  borderColor: colors.border,
                },
              ]}
              accessibilityLabel="Masuk dengan Google, segera hadir"
            >
              <Icon name="google" size={19} color={colors.textTertiary} />
              <Text style={[Typography.body2, { color: colors.textTertiary }]}>
                Masuk dengan Google (Segera hadir)
              </Text>
            </View>

            <View style={styles.footer}>
              <Text style={[Typography.body2, { color: colors.textSecondary }]}>
                Belum punya akun?{' '}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('Register')}
                hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
                accessibilityRole="button"
              >
                <Text style={[Typography.subtitle2, { color: colors.primary }]}>
                  Daftar sekarang
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: { flexGrow: 1 },
  hero: {
    paddingHorizontal: Spacing.screenPadding + 4,
    paddingBottom: Spacing.xl + 8,
    overflow: 'hidden',
  },
  body: {
    paddingHorizontal: Spacing.screenPadding,
    marginTop: -Spacing.md,
    gap: Spacing.md,
  },
  formCard: {
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  forgotWrap: {
    alignSelf: 'flex-end',
    marginTop: -Spacing.xs,
    paddingVertical: 2,
  },
  googleDisabled: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    minHeight: 48,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    paddingHorizontal: Spacing.md,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.md,
  },
});

export default LoginScreen;
