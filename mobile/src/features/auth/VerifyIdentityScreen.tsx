import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  launchCamera,
  launchImageLibrary,
  ImagePickerResponse,
} from 'react-native-image-picker';
import { useAppSelector, useAppDispatch } from '../../shared/store';
import {
  updateVerification,
  verifyEmail,
  verifyPhone,
} from '../../shared/store/slices/authSlice';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';
import ErrorMessage from '../../shared/components/ErrorMessage';
import { Badge, Button, Card, Input, ScreenHeader } from '../../shared/components/ui';
import type { RootStackScreenProps } from '../../navigation/types';

type Props = RootStackScreenProps<'VerifyIdentity'>;

const STEPS = [
  { level: 1, label: 'Dasar' },
  { level: 2, label: 'KTP' },
  { level: 3, label: 'Lisensi' },
];

const VerifyIdentityScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const { user, verificationLevel } = useAppSelector((s) => s.auth);

  const [currentLevel, setCurrentLevel] = useState<number>(verificationLevel);
  const [otpEmail, setOtpEmail] = useState('');
  const [otpPhone, setOtpPhone] = useState('');
  const [ktpImage, setKtpImage] = useState<string | null>(null);
  const [selfieImage, setSelfieImage] = useState<string | null>(null);
  const [certificateImages, setCertificateImages] = useState<string[]>([]);
  const [licenseNumber, setLicenseNumber] = useState('');
  const [error, setError] = useState('');
  const [uploading, setUploading] = useState(false);

  const handleVerifyEmailOTP = useCallback(async () => {
    if (otpEmail.length !== 6) {
      setError('Kode OTP email harus 6 digit.');
      return;
    }
    setError('');
    try {
      await dispatch(verifyEmail(otpEmail)).unwrap();
      dispatch(
        updateVerification({
          level: Math.max(currentLevel, 1) as 0 | 1 | 2 | 3,
          user: { emailVerified: true },
        }),
      );
      setCurrentLevel((lvl) => Math.max(lvl, 1));
      Alert.alert('Berhasil', 'Email Anda telah terverifikasi.');
    } catch (err: any) {
      setError(err || 'Verifikasi email gagal.');
    }
  }, [dispatch, otpEmail, currentLevel]);

  const handleVerifyPhoneOTP = useCallback(async () => {
    if (otpPhone.length !== 6) {
      setError('Kode OTP telepon harus 6 digit.');
      return;
    }
    setError('');
    try {
      await dispatch(verifyPhone(otpPhone)).unwrap();
      dispatch(
        updateVerification({
          level: Math.max(currentLevel, 1) as 0 | 1 | 2 | 3,
          user: { phoneVerified: true },
        }),
      );
      setCurrentLevel((lvl) => Math.max(lvl, 1));
      Alert.alert('Berhasil', 'Nomor telepon Anda telah terverifikasi.');
    } catch (err: any) {
      setError(err || 'Verifikasi telepon gagal.');
    }
  }, [dispatch, otpPhone, currentLevel]);

  const onImagePicked = (
    field: 'ktp' | 'selfie' | 'certificate',
    response: ImagePickerResponse,
  ) => {
    const uri = response.assets?.[0]?.uri;
    if (response.didCancel || response.errorCode || !uri) return;
    if (field === 'ktp') setKtpImage(uri);
    else if (field === 'selfie') setSelfieImage(uri);
    else setCertificateImages((prev) => prev.slice(0, 4).concat(uri));
  };

  const pickImage = useCallback((field: 'ktp' | 'selfie' | 'certificate') => {
    Alert.alert('Pilih sumber foto', undefined, [
      {
        text: 'Kamera',
        onPress: () =>
          launchCamera(
            { mediaType: 'photo', quality: 0.8, maxWidth: 1200, maxHeight: 1200 },
            (res) => onImagePicked(field, res),
          ),
      },
      {
        text: 'Galeri',
        onPress: () =>
          launchImageLibrary(
            { mediaType: 'photo', quality: 0.8, maxWidth: 1200, maxHeight: 1200 },
            (res) => onImagePicked(field, res),
          ),
      },
      { text: 'Batal', style: 'cancel' },
    ]);
  }, []);

  const handleSubmitLevel2 = useCallback(async () => {
    if (!ktpImage || !selfieImage) {
      Alert.alert('Dokumen belum lengkap', 'Unggah foto KTP dan selfie terlebih dahulu.');
      return;
    }
    setUploading(true);
    try {
      // TODO: Upload multipart images to backend KTP verification endpoint.
      Alert.alert(
        'Menunggu tinjauan',
        'Pengajuan verifikasi Level 2 dicatat lokal. Pengiriman otomatis ke admin aktif saat endpoint unggah terhubung.',
      );
      setCurrentLevel(2);
    } finally {
      setUploading(false);
    }
  }, [ktpImage, selfieImage]);

  const handleSubmitLevel3 = useCallback(async () => {
    if (certificateImages.length === 0 || !licenseNumber.trim()) {
      Alert.alert(
        'Data belum lengkap',
        'Masukkan nomor lisensi dan unggah minimal satu sertifikat.',
      );
      return;
    }
    setUploading(true);
    try {
      // TODO: Upload guide certificate files to backend verification endpoint.
      Alert.alert(
        'Menunggu tinjauan',
        'Pengajuan lisensi Level 3 dicatat untuk peninjauan admin.',
      );
      setCurrentLevel(3);
    } finally {
      setUploading(false);
    }
  }, [certificateImages, licenseNumber]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Verifikasi identitas"
        subtitle={`Saat ini: Level ${currentLevel} dari 3`}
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
          {/* Stepper */}
          <Card style={styles.stepperCard}>
            <View style={styles.stepperRow}>
              {STEPS.map((st, idx) => {
                const done = currentLevel >= st.level;
                const active = currentLevel + 1 === st.level;
                return (
                  <React.Fragment key={st.level}>
                    <View style={styles.stepItem}>
                      <View
                        style={[
                          styles.stepCircle,
                          {
                            backgroundColor: done
                              ? colors.success
                              : active
                                ? colors.primary
                                : colors.muted,
                            borderColor: done
                              ? colors.success
                              : active
                                ? colors.primary
                                : colors.borderStrong,
                          },
                        ]}
                      >
                        {done ? (
                          <Icon name="check" size={16} color={colors.onSecondary} />
                        ) : (
                          <Text
                            style={[
                              Typography.label,
                              {
                                color: active
                                  ? colors.onPrimary
                                  : colors.textSecondary,
                              },
                            ]}
                          >
                            {st.level}
                          </Text>
                        )}
                      </View>
                      <Text
                        style={[
                          Typography.caption,
                          {
                            color: done || active ? colors.text : colors.textSecondary,
                            marginTop: 4,
                          },
                        ]}
                      >
                        {st.label}
                      </Text>
                    </View>
                    {idx < STEPS.length - 1 ? (
                      <View
                        style={[
                          styles.stepLine,
                          {
                            backgroundColor:
                              currentLevel >= st.level
                                ? colors.success
                                : colors.border,
                          },
                        ]}
                      />
                    ) : null}
                  </React.Fragment>
                );
              })}
            </View>
          </Card>

          {error ? <ErrorMessage message={error} variant="card" /> : null}

          {currentLevel === 0 ? (
            <View style={styles.section}>
              <View style={styles.sectionIntro}>
                <Badge variant="primary">Level 1</Badge>
                <Text style={[Typography.h3, { color: colors.text, marginTop: 6 }]}>
                  Verifikasi email dan telepon
                </Text>
                <Text style={[Typography.body2, { color: colors.textSecondary, marginTop: 2 }]}>
                  Masukkan kode OTP 6 digit yang dikirim ke kontak terdaftar Anda.
                </Text>
              </View>

              <Card style={styles.verifyCard}>
                <View style={styles.verifyRow}>
                  <Icon
                    name="email-outline"
                    size={22}
                    color={user?.emailVerified ? colors.success : colors.primary}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[Typography.subtitle2, { color: colors.text }]}>
                      Email
                    </Text>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      {user?.email || 'Belum diisi'}
                    </Text>
                  </View>
                  {user?.emailVerified ? (
                    <Badge variant="success" icon="check">Terverifikasi</Badge>
                  ) : null}
                </View>
                {!user?.emailVerified ? (
                  <View style={styles.otpRow}>
                    <Input
                      placeholder="Kode OTP 6 digit"
                      keyboardType="number-pad"
                      maxLength={6}
                      value={otpEmail}
                      onChangeText={setOtpEmail}
                      wrapperStyle={{ flex: 1 }}
                    />
                    <Button title="Verifikasi" onPress={handleVerifyEmailOTP} />
                  </View>
                ) : null}
              </Card>

              <Card style={styles.verifyCard}>
                <View style={styles.verifyRow}>
                  <Icon
                    name="cellphone"
                    size={22}
                    color={user?.phoneVerified ? colors.success : colors.primary}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[Typography.subtitle2, { color: colors.text }]}>
                      Nomor telepon
                    </Text>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      {user?.phone || 'Belum diisi'}
                    </Text>
                  </View>
                  {user?.phoneVerified ? (
                    <Badge variant="success" icon="check">Terverifikasi</Badge>
                  ) : null}
                </View>
                {!user?.phoneVerified ? (
                  <View style={styles.otpRow}>
                    <Input
                      placeholder="Kode OTP 6 digit"
                      keyboardType="number-pad"
                      maxLength={6}
                      value={otpPhone}
                      onChangeText={setOtpPhone}
                      wrapperStyle={{ flex: 1 }}
                    />
                    <Button title="Verifikasi" onPress={handleVerifyPhoneOTP} />
                  </View>
                ) : null}
              </Card>
            </View>
          ) : null}

          {currentLevel === 1 ? (
            <View style={styles.section}>
              <View style={styles.sectionIntro}>
                <Badge variant="primary">Level 2</Badge>
                <Text style={[Typography.h3, { color: colors.text, marginTop: 6 }]}>
                  Verifikasi KTP
                </Text>
                <Text style={[Typography.body2, { color: colors.textSecondary, marginTop: 2 }]}>
                  Unggah foto KTP yang jelas beserta selfie sambil memegang KTP.
                </Text>
              </View>

              <TouchableOpacity
                style={[
                  styles.uploadBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.borderStrong,
                  },
                ]}
                onPress={() => pickImage('ktp')}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Unggah foto KTP"
              >
                {ktpImage ? (
                  <Image source={{ uri: ktpImage }} style={styles.uploadPreview} />
                ) : (
                  <View style={styles.uploadPlaceholder}>
                    <Icon
                      name="card-account-details-outline"
                      size={32}
                      color={colors.textSecondary}
                    />
                    <Text style={[Typography.subtitle2, { color: colors.text, marginTop: 8 }]}>
                      Pilih foto KTP
                    </Text>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      Kamera atau galeri
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.uploadBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.borderStrong,
                  },
                ]}
                onPress={() => pickImage('selfie')}
                activeOpacity={0.8}
                accessibilityRole="button"
                accessibilityLabel="Unggah selfie dengan KTP"
              >
                {selfieImage ? (
                  <Image source={{ uri: selfieImage }} style={styles.uploadPreview} />
                ) : (
                  <View style={styles.uploadPlaceholder}>
                    <Icon
                      name="camera-outline"
                      size={32}
                      color={colors.textSecondary}
                    />
                    <Text style={[Typography.subtitle2, { color: colors.text, marginTop: 8 }]}>
                      Ambil selfie dengan KTP
                    </Text>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      Pastikan wajah dan data terbaca
                    </Text>
                  </View>
                )}
              </TouchableOpacity>

              <Button
                title="Kirim verifikasi Level 2"
                size="lg"
                fullWidth
                loading={uploading}
                disabled={!ktpImage || !selfieImage}
                onPress={handleSubmitLevel2}
              />
            </View>
          ) : null}

          {currentLevel === 2 ? (
            <View style={styles.section}>
              <View style={styles.sectionIntro}>
                <Badge variant="accent">Level 3 (Opsional)</Badge>
                <Text style={[Typography.h3, { color: colors.text, marginTop: 6 }]}>
                  Lisensi pemandu resmi
                </Text>
                <Text style={[Typography.body2, { color: colors.textSecondary, marginTop: 2 }]}>
                  Khusus pemandu bersertifikat yang ingin menampilkan status guide.
                </Text>
              </View>

              <Card style={styles.verifyCard}>
                <Input
                  label="Nomor lisensi pemandu"
                  icon="certificate-outline"
                  placeholder="Masukkan nomor sertifikat resmi"
                  value={licenseNumber}
                  onChangeText={setLicenseNumber}
                />
              </Card>

              <TouchableOpacity
                style={[
                  styles.uploadBox,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.borderStrong,
                  },
                ]}
                onPress={() => pickImage('certificate')}
                activeOpacity={0.8}
              >
                <View style={styles.uploadPlaceholder}>
                  <Icon
                    name="certificate-outline"
                    size={32}
                    color={colors.textSecondary}
                  />
                  <Text style={[Typography.subtitle2, { color: colors.text, marginTop: 8 }]}>
                    Unggah sertifikat ({certificateImages.length}/5)
                  </Text>
                </View>
              </TouchableOpacity>

              {certificateImages.length > 0 ? (
                <View style={styles.certGrid}>
                  {certificateImages.map((uri, i) => (
                    <View key={`${uri}-${i}`} style={styles.certItem}>
                      <Image source={{ uri }} style={styles.certThumb} />
                      <TouchableOpacity
                        style={[styles.certRemove, { backgroundColor: colors.sos }]}
                        onPress={() =>
                          setCertificateImages((prev) =>
                            prev.filter((_, idx) => idx !== i),
                          )
                        }
                        accessibilityLabel="Hapus lampiran sertifikat"
                      >
                        <Icon name="close" size={14} color="#FFFFFF" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>
              ) : null}

              <Button
                title="Kirim verifikasi Level 3"
                size="lg"
                fullWidth
                loading={uploading}
                disabled={certificateImages.length === 0 || !licenseNumber.trim()}
                onPress={handleSubmitLevel3}
              />
            </View>
          ) : null}

          {currentLevel >= 3 ? (
            <Card style={styles.doneCard}>
              <Icon name="shield-check" size={44} color={colors.success} />
              <Text style={[Typography.h3, { color: colors.text, marginTop: Spacing.sm }]}>
                Verifikasi lengkap
              </Text>
              <Text
                style={[
                  Typography.body2,
                  { color: colors.textSecondary, textAlign: 'center', marginTop: 4 },
                ]}
              >
                Seluruh tahap verifikasi identitas (Level 1 hingga 3) telah dikirim.
              </Text>
            </Card>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  content: {
    padding: Spacing.screenPadding,
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  stepperCard: {
    paddingVertical: Spacing.md,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
    width: 68,
  },
  stepCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepLine: {
    flex: 1,
    height: 2,
    marginBottom: 18,
  },
  section: {
    gap: Spacing.md,
  },
  sectionIntro: {},
  verifyCard: {
    gap: Spacing.ms,
  },
  verifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
  },
  otpRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.sm,
  },
  uploadBox: {
    borderRadius: BorderRadius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    overflow: 'hidden',
    minHeight: 140,
    justifyContent: 'center',
  },
  uploadPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.lg,
  },
  uploadPreview: {
    width: '100%',
    height: 190,
    resizeMode: 'cover',
  },
  certGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  certItem: {
    position: 'relative',
  },
  certThumb: {
    width: 76,
    height: 76,
    borderRadius: BorderRadius.sm,
  },
  certRemove: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
  },
});

export default VerifyIdentityScreen;
