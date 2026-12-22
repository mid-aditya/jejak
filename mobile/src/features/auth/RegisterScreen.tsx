import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppDispatch } from '../../shared/store';
import { registerUser } from '../../shared/store/slices/authSlice';
import { useTheme } from '../../config/ThemeContext';
import { Spacing, Typography } from '../../config/theme';
import {
  validateEmail,
  validatePassword,
  validateConfirmPassword,
  validateFullName,
} from '../../shared/utils/validators';
import ErrorMessage from '../../shared/components/ErrorMessage';
import {
  BottomSheetModal,
  Button,
  Card,
  Input,
  ScreenHeader,
} from '../../shared/components/ui';
import type { AuthScreenProps } from '../../navigation/types';

type Props = AuthScreenProps<'Register'>;

const RegisterScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [legalDoc, setLegalDoc] = useState<'terms' | 'privacy' | null>(null);

  const handleChange = useCallback(
    (field: string, value: string) => {
      setForm((prev) => ({ ...prev, [field]: value }));
      if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
    },
    [errors],
  );

  const validateAll = useCallback((): boolean => {
    const next: Record<string, string> = {};
    const nameRes = validateFullName(form.fullName);
    if (!nameRes.isValid) next.fullName = nameRes.message;
    const emailRes = validateEmail(form.email);
    if (!emailRes.isValid) next.email = emailRes.message;
    const passRes = validatePassword(form.password);
    if (!passRes.isValid) next.password = passRes.message;
    const confRes = validateConfirmPassword(form.password, form.confirmPassword);
    if (!confRes.isValid) next.confirmPassword = confRes.message;
    if (!agreeTerms) next.terms = 'Anda harus menyetujui syarat dan ketentuan.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [form, agreeTerms]);

  const handleRegister = useCallback(async () => {
    if (!validateAll()) return;
    setIsLoading(true);
    setError('');
    try {
      await dispatch(
        registerUser({
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          password: form.password,
        }),
      ).unwrap();
      navigation.navigate('VerifyEmail', { email: form.email.trim() });
    } catch (err: any) {
      setError(err || 'Pendaftaran gagal. Periksa koneksi Anda lalu coba lagi.');
    } finally {
      setIsLoading(false);
    }
  }, [dispatch, form, validateAll, navigation]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Daftar akun"
        onBack={() => navigation.goBack()}
      />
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
          <Text style={[Typography.body2, { color: colors.textSecondary }]}>
            Buat akun Jejak untuk menyimpan kontak darurat, informasi medis, dan
            catatan check-in pendakian.
          </Text>

          <Card style={styles.formCard}>
            <Input
              label="Nama lengkap"
              icon="account-outline"
              error={errors.fullName || undefined}
              placeholder="Nama lengkap Anda"
              value={form.fullName}
              onChangeText={(v) => handleChange('fullName', v)}
              autoCapitalize="words"
              returnKeyType="next"
            />

            <Input
              label="Email"
              icon="email-outline"
              error={errors.email || undefined}
              placeholder="nama@email.com"
              value={form.email}
              onChangeText={(v) => handleChange('email', v)}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
            />

            <Input
              label="Password"
              icon="lock-outline"
              error={errors.password || undefined}
              placeholder="Minimal 8 karakter, huruf besar dan angka"
              value={form.password}
              onChangeText={(v) => handleChange('password', v)}
              secureTextEntry
              returnKeyType="next"
            />

            <Input
              label="Konfirmasi password"
              icon="lock-outline"
              error={errors.confirmPassword || undefined}
              placeholder="Ketik ulang password"
              value={form.confirmPassword}
              onChangeText={(v) => handleChange('confirmPassword', v)}
              secureTextEntry
              returnKeyType="done"
            />

            <View style={styles.termsBlock}>
              <TouchableOpacity
                style={styles.termsRow}
                onPress={() => {
                  setAgreeTerms((v) => !v);
                  if (errors.terms) setErrors((prev) => ({ ...prev, terms: '' }));
                }}
                activeOpacity={0.75}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: agreeTerms }}
              >
                <Icon
                  name={agreeTerms ? 'checkbox-marked' : 'checkbox-blank-outline'}
                  size={22}
                  color={agreeTerms ? colors.primary : colors.borderStrong}
                />
                <Text style={[Typography.body2, { color: colors.textSecondary, flex: 1 }]}>
                  Saya menyetujui ketentuan penggunaan Jejak.
                </Text>
              </TouchableOpacity>

              <View style={styles.legalLinks}>
                <TouchableOpacity
                  onPress={() => setLegalDoc('terms')}
                  hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                >
                  <Text style={[Typography.link, { color: colors.primary, fontSize: 13 }]}>
                    Baca Syarat & Ketentuan
                  </Text>
                </TouchableOpacity>
                <Text style={[Typography.caption, { color: colors.textTertiary }]}>·</Text>
                <TouchableOpacity
                  onPress={() => setLegalDoc('privacy')}
                  hitSlop={{ top: 8, bottom: 8, left: 6, right: 6 }}
                >
                  <Text style={[Typography.link, { color: colors.primary, fontSize: 13 }]}>
                    Kebijakan Privasi
                  </Text>
                </TouchableOpacity>
              </View>

              {errors.terms ? (
                <Text style={[Typography.caption, { color: colors.dangerText }]}>
                  {errors.terms}
                </Text>
              ) : null}
            </View>

            {error ? <ErrorMessage message={error} variant="card" /> : null}

            <Button
              title="Buat akun"
              onPress={handleRegister}
              loading={isLoading}
              size="lg"
              fullWidth
            />
          </Card>

          <View style={styles.footer}>
            <Text style={[Typography.body2, { color: colors.textSecondary }]}>
              Sudah punya akun?{' '}
            </Text>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              hitSlop={{ top: 12, bottom: 12, left: 8, right: 8 }}
            >
              <Text style={[Typography.subtitle2, { color: colors.primary }]}>
                Masuk
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomSheetModal
        visible={legalDoc !== null}
        onClose={() => setLegalDoc(null)}
        title={
          legalDoc === 'privacy' ? 'Kebijakan Privasi' : 'Syarat & Ketentuan'
        }
        subtitle="Ringkasan dokumen (versi lengkap menyusul)"
      >
        <Text style={[Typography.body2, { color: colors.text, lineHeight: 22 }]}>
          {legalDoc === 'privacy'
            ? 'Data lokasi GPS, kontak darurat, dan informasi medis hanya digunakan untuk pencatatan check-in/out serta fitur SOS saat Anda mengaktifkannya. Informasi sensitif pada permintaan API dienkripsi oleh klien sebelum dikirim.'
            : 'Jejak membantu pencatatan rencana pendakian, akses informasi gunung, dan koordinasi darurat. Aplikasi ini tidak menggantikan prosedur keselamatan resmi, perizinan taman nasional, atau arahan petugas SAR di lapangan.'}
        </Text>
      </BottomSheetModal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  scrollContent: {
    flexGrow: 1,
    padding: Spacing.screenPadding,
    gap: Spacing.md,
  },
  formCard: {
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  termsBlock: {
    gap: Spacing.xs,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    minHeight: 36,
  },
  legalLinks: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingLeft: 30,
    flexWrap: 'wrap',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
});

export default RegisterScreen;
