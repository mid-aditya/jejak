import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { apiClient } from '../../shared/services/api-client';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';
import { Button, Card, ScreenHeader } from '../../shared/components/ui';
import type { AuthScreenProps } from '../../navigation/types';

type Props = AuthScreenProps<'VerifyEmail'>;

const VerifyEmailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { colors } = useTheme();
  const email = route.params?.email ?? '';
  const [isResending, setIsResending] = useState(false);
  const [resent, setResent] = useState(false);

  const handleResend = useCallback(async () => {
    if (!email) return;
    setIsResending(true);
    try {
      await apiClient.post('/auth/resend-confirmation', { email });
      setResent(true);
    } catch (err: any) {
      Alert.alert(
        'Gagal mengirim ulang',
        err?.response?.data?.message ||
          err?.message ||
          'Tidak dapat mengirim ulang email verifikasi.',
      );
    } finally {
      setIsResending(false);
    }
  }, [email]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Verifikasi email"
        onBack={() => navigation.goBack()}
      />
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Card style={styles.card}>
          <View
            style={[styles.iconBox, { backgroundColor: colors.primaryFaded }]}
          >
            <Icon name="email-check-outline" size={30} color={colors.primary} />
          </View>
          <Text style={[Typography.h3, { color: colors.text, textAlign: 'center' }]}>
            Periksa kotak masuk Anda
          </Text>
          <Text
            style={[
              Typography.body2,
              { color: colors.textSecondary, textAlign: 'center', marginTop: 6 },
            ]}
          >
            Kami mengirim tautan verifikasi ke{' '}
            <Text style={[Typography.subtitle2, { color: colors.primary }]}>
              {email || 'email Anda'}
            </Text>
            . Buka tautan tersebut untuk mengaktifkan akun.
          </Text>

          <View
            style={[
              styles.noteBox,
              { backgroundColor: colors.infoFaded, borderColor: colors.info },
            ]}
          >
            <Icon name="information-outline" size={18} color={colors.infoText} />
            <Text style={[Typography.caption, { color: colors.infoText, flex: 1 }]}>
              Belum menerima email? Periksa folder spam. Tautan berlaku 24 jam.
            </Text>
          </View>

          {resent ? (
            <View
              style={[
                styles.noteBox,
                {
                  backgroundColor: colors.successFaded,
                  borderColor: colors.success,
                  marginTop: Spacing.sm,
                },
              ]}
            >
              <Icon
                name="check-circle-outline"
                size={18}
                color={colors.successText}
              />
              <Text
                style={[Typography.caption, { color: colors.successText, flex: 1 }]}
              >
                Email verifikasi telah dikirim ulang.
              </Text>
            </View>
          ) : null}

          <View style={styles.actions}>
            <Button
              title={resent ? 'Kirim ulang lagi' : 'Kirim ulang email'}
              variant="outline"
              onPress={handleResend}
              loading={isResending}
              disabled={!email || isResending}
              fullWidth
            />
            <Button
              title="Masuk ke akun"
              size="lg"
              onPress={() => navigation.navigate('Login')}
              fullWidth
            />
            <Button
              title="Gunakan email lain"
              variant="ghost"
              onPress={() => navigation.navigate('Register')}
            />
          </View>
        </Card>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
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
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    padding: Spacing.ms,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    width: '100%',
    marginTop: Spacing.lg,
  },
  actions: {
    width: '100%',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
  },
});

export default VerifyEmailScreen;
