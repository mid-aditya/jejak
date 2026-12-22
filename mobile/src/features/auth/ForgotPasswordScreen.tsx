import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';
import { Button, Card, Input, ScreenHeader } from '../../shared/components/ui';
import { apiClient } from '../../shared/services/api-client';
import { validateEmail } from '../../shared/utils/validators';
import type { AuthScreenProps } from '../../navigation/types';

type Props = AuthScreenProps<'ForgotPassword'>;

const ForgotPasswordScreen: React.FC<Props> = ({ navigation, route }) => {
  const { colors } = useTheme();
  const [email, setEmail] = useState(route.params?.email ?? '');
  const [emailError, setEmailError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = useCallback(async () => {
    const result = validateEmail(email);
    if (!result.isValid) {
      setEmailError(result.message);
      return;
    }
    setEmailError('');
    setIsLoading(true);
    try {
      await apiClient.post('/auth/forgot-password', {
        emailOrPhone: email.trim(),
      });
      setSent(true);
    } catch (err: any) {
      Alert.alert(
        'Gagal mengirim tautan',
        err?.response?.data?.message ||
          err?.message ||
          'Terjadi kesalahan. Coba lagi beberapa saat.',
      );
    } finally {
      setIsLoading(false);
    }
  }, [email]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Lupa password"
        onBack={() => navigation.goBack()}
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Card style={styles.card}>
            <View
              style={[
                styles.iconBox,
                {
                  backgroundColor: sent
                    ? colors.successFaded
                    : colors.primaryFaded,
                },
              ]}
            >
              <Icon
                name={sent ? 'check-circle-outline' : 'key-outline'}
                size={30}
                color={sent ? colors.success : colors.primary}
              />
            </View>

            {sent ? (
              <>
                <Text style={[Typography.h3, { color: colors.text, textAlign: 'center' }]}>
                  Tautan reset dikirim
                </Text>
                <Text
                  style={[
                    Typography.body2,
                    { color: colors.textSecondary, textAlign: 'center', marginTop: 6 },
                  ]}
                >
                  Jika {email} terdaftar, kami telah mengirim tautan untuk mengatur
                  ulang password. Periksa kotak masuk atau folder spam Anda.
                </Text>
                <Button
                  title="Kembali ke Masuk"
                  size="lg"
                  fullWidth
                  onPress={() => navigation.navigate('Login')}
                  style={{ marginTop: Spacing.lg }}
                />
              </>
            ) : (
              <>
                <Text style={[Typography.h3, { color: colors.text, textAlign: 'center' }]}>
                  Atur ulang password
                </Text>
                <Text
                  style={[
                    Typography.body2,
                    { color: colors.textSecondary, textAlign: 'center', marginTop: 6 },
                  ]}
                >
                  Masukkan alamat email yang terdaftar untuk menerima tautan reset
                  password.
                </Text>

                <View style={styles.form}>
                  <Input
                    label="Email"
                    icon="email-outline"
                    error={emailError || undefined}
                    placeholder="nama@email.com"
                    value={email}
                    onChangeText={(t) => {
                      setEmail(t);
                      if (emailError) setEmailError('');
                    }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    returnKeyType="done"
                    editable={!isLoading}
                  />
                </View>

                <Button
                  title="Kirim tautan reset"
                  size="lg"
                  fullWidth
                  loading={isLoading}
                  onPress={handleSubmit}
                  style={{ marginTop: Spacing.md }}
                />
              </>
            )}
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: {
    flexGrow: 1,
    padding: Spacing.screenPadding,
    justifyContent: 'center',
  },
  card: {
    padding: Spacing.lg,
    alignItems: 'center',
  },
  iconBox: {
    width: 60,
    height: 60,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  form: {
    width: '100%',
    marginTop: Spacing.lg,
  },
});

export default ForgotPasswordScreen;
