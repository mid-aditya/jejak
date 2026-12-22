import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {
  launchCamera,
  launchImageLibrary,
  ImagePickerResponse,
} from 'react-native-image-picker';
import { useAppDispatch, useAppSelector } from '../../shared/store';
import {
  EmergencyContact,
  patchLocalProfile,
  SkillLevel,
  updateProfile,
  UpdateProfilePayload,
} from '../../shared/store/slices/authSlice';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, FontStyle, Spacing, Typography } from '../../config/theme';
import {
  Avatar,
  Badge,
  BottomSheetModal,
  Button,
  Card,
  EmptyState,
  Input,
  SectionHeader,
} from '../../shared/components/ui';
import ErrorMessage from '../../shared/components/ErrorMessage';
import {
  validateEmergencyContactName,
  validateEmergencyContactPhone,
} from '../../shared/utils/validators';
import type { MainTabScreenProps } from '../../navigation/types';

type Props = MainTabScreenProps<'Profile'>;

const SKILL_OPTIONS: Array<{
  level: SkillLevel;
  label: string;
  desc: string;
  icon: string;
}> = [
  { level: 'beginner', label: 'Pemula', desc: '< 2.000 mdpl', icon: 'hiking' },
  { level: 'intermediate', label: 'Menengah', desc: '2.000-3.000 mdpl', icon: 'slope-uphill' },
  { level: 'advanced', label: 'Mahir', desc: '3.000+ mdpl, teknis', icon: 'terrain' },
  { level: 'expert', label: 'Ahli', desc: 'Navigasi & SAR', icon: 'compass-outline' },
];

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const { colors, isDark, toggleTheme } = useTheme();
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);

  const [editOpen, setEditOpen] = useState(false);
  const [editName, setEditName] = useState(user?.fullName ?? '');
  const [editBio, setEditBio] = useState(user?.bio ?? '');
  const [editPhone, setEditPhone] = useState(user?.phone ?? '');
  const [saving, setSaving] = useState(false);

  const [contactOpen, setContactOpen] = useState(false);
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactRelation, setContactRelation] = useState('');
  const [contactError, setContactError] = useState('');

  const [medicalOpen, setMedicalOpen] = useState(false);
  const [bloodType, setBloodType] = useState(user?.medicalInfo?.bloodType ?? '');
  const [allergies, setAllergies] = useState(
    user?.medicalInfo?.allergies?.join(', ') ?? '',
  );
  const [conditions, setConditions] = useState(
    user?.medicalInfo?.conditions?.join(', ') ?? '',
  );
  const [medications, setMedications] = useState(
    user?.medicalInfo?.medications?.join(', ') ?? '',
  );

  useEffect(() => {
    if (!user) return;
    setEditName(user.fullName ?? '');
    setEditBio(user.bio ?? '');
    setEditPhone(user.phone ?? '');
    setBloodType(user.medicalInfo?.bloodType ?? '');
    setAllergies(user.medicalInfo?.allergies?.join(', ') ?? '');
    setConditions(user.medicalInfo?.conditions?.join(', ') ?? '');
    setMedications(user.medicalInfo?.medications?.join(', ') ?? '');
  }, [user]);

  const persistProfile = useCallback(
    async (payload: UpdateProfilePayload, extraLocal?: Record<string, any>) => {
      setSaving(true);
      try {
        await dispatch(updateProfile(payload)).unwrap();
        if (extraLocal) dispatch(patchLocalProfile(extraLocal));
        return true;
      } catch {
        dispatch(patchLocalProfile({ ...payload, ...extraLocal }));
        return false;
      } finally {
        setSaving(false);
      }
    },
    [dispatch],
  );

  const handleAvatarResult = (res: ImagePickerResponse) => {
    const uri = res.assets?.[0]?.uri;
    if (res.didCancel || res.errorCode || !uri) return;
    persistProfile({ avatar: uri });
  };

  const handlePickAvatar = () => {
    Alert.alert('Ganti foto profil', 'Pilih sumber foto', [
      {
        text: 'Kamera',
        onPress: () =>
          launchCamera(
            { mediaType: 'photo', quality: 0.8, maxWidth: 800, maxHeight: 800 },
            handleAvatarResult,
          ),
      },
      {
        text: 'Galeri',
        onPress: () =>
          launchImageLibrary(
            { mediaType: 'photo', quality: 0.8, maxWidth: 800, maxHeight: 800 },
            handleAvatarResult,
          ),
      },
      { text: 'Batal', style: 'cancel' },
    ]);
  };

  const handleSaveProfile = async () => {
    if (editName.trim().length < 2) {
      Alert.alert('Nama tidak valid', 'Masukkan minimal 2 karakter untuk nama.');
      return;
    }
    const synced = await persistProfile(
      { fullName: editName.trim(), bio: editBio.trim() },
      { phone: editPhone.trim() },
    );
    setEditOpen(false);
    if (!synced) {
      Alert.alert(
        'Tersimpan lokal',
        'Perubahan disimpan di perangkat. Akan disinkronkan saat server terhubung.',
      );
    }
  };

  const handleSkillChange = async (level: SkillLevel) => {
    await persistProfile({ skillLevel: level });
  };

  const openContactModal = (existing?: EmergencyContact) => {
    if (existing) {
      setEditingContactId(existing.id);
      setContactName(existing.name);
      setContactPhone(existing.phone);
      setContactRelation(existing.relationship);
    } else {
      setEditingContactId(null);
      setContactName('');
      setContactPhone('');
      setContactRelation('');
    }
    setContactError('');
    setContactOpen(true);
  };

  const handleSaveContact = async () => {
    const nameCheck = validateEmergencyContactName(contactName);
    if (!nameCheck.isValid) {
      setContactError(nameCheck.message);
      return;
    }
    const phoneCheck = validateEmergencyContactPhone(contactPhone);
    if (!phoneCheck.isValid) {
      setContactError(phoneCheck.message);
      return;
    }
    const current = user?.emergencyContacts ?? [];
    const nextItem: EmergencyContact = {
      id: editingContactId ?? `ec-${Date.now()}`,
      name: contactName.trim(),
      phone: contactPhone.trim(),
      relationship: contactRelation.trim() || 'Kontak darurat',
    };
    const updated = editingContactId
      ? current.map((c) => (c.id === editingContactId ? nextItem : c))
      : [...current, nextItem];
    await persistProfile({ emergencyContacts: updated });
    setContactOpen(false);
  };

  const handleDeleteContact = (id: string) => {
    Alert.alert('Hapus kontak darurat', 'Hapus kontak ini dari daftar?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          const updated = (user?.emergencyContacts ?? []).filter(
            (c) => c.id !== id,
          );
          await persistProfile({ emergencyContacts: updated });
        },
      },
    ]);
  };

  const handleSaveMedical = async () => {
    const splitList = (val: string) =>
      val
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
    await persistProfile({
      medicalInfo: {
        bloodType: bloodType || undefined,
        allergies: splitList(allergies),
        conditions: splitList(conditions),
        medications: splitList(medications),
      },
    });
    setMedicalOpen(false);
  };

  if (!user) {
    return (
      <View
        style={[
          styles.container,
          styles.centered,
          { backgroundColor: colors.background },
        ]}
      >
        <EmptyState
          icon="account-outline"
          title="Belum masuk"
          message="Masuk ke akun Anda untuk melihat dan mengelola profil pendaki."
        />
      </View>
    );
  }

  const history = user.history ?? [];
  const completedCount = history.filter((h) => h.completed).length;
  const contacts = user.emergencyContacts ?? [];
  const medical = user.medicalInfo;

  const verifyBadge =
    user.verificationLevel >= 3
      ? { label: 'Level 3 · Guide', variant: 'success' as const, icon: 'shield-check' }
      : user.verificationLevel === 2
        ? { label: 'Level 2 · KTP', variant: 'info' as const, icon: 'shield-check-outline' }
        : user.verificationLevel === 1
          ? { label: 'Level 1 · Dasar', variant: 'primary' as const, icon: 'shield-half-full' }
          : { label: 'Belum verifikasi', variant: 'secondary' as const, icon: 'shield-off-outline' };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + Spacing.ms,
            backgroundColor: colors.surface,
            borderBottomColor: colors.borderLight,
          },
        ]}
      >
        <Text style={[Typography.h3, { color: colors.text }]}>Profil</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={toggleTheme}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel={
              isDark ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'
            }
          >
            <Icon
              name={isDark ? 'white-balance-sunny' : 'weather-night'}
              size={22}
              color={colors.text}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('Settings')}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel="Buka pengaturan"
          >
            <Icon name="cog-outline" size={22} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Identity Plate */}
        <Card style={styles.identityCard}>
          <View style={styles.identityRow}>
            <View style={styles.avatarWrap}>
              <Avatar name={user.fullName || 'Pendaki'} uri={user.avatar} size={72} />
              <TouchableOpacity
                style={[
                  styles.cameraBtn,
                  {
                    backgroundColor: colors.primary,
                    borderColor: colors.surface,
                  },
                ]}
                onPress={handlePickAvatar}
                activeOpacity={0.8}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                accessibilityRole="button"
                accessibilityLabel="Ganti foto profil"
              >
                <Icon name="camera-outline" size={15} color={colors.onPrimary} />
              </TouchableOpacity>
            </View>

            <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
              <Text
                style={[Typography.h3, { color: colors.text }]}
                numberOfLines={1}
              >
                {user.fullName || 'Pendaki'}
              </Text>
              <Text
                style={[Typography.caption, { color: colors.textSecondary }]}
                numberOfLines={1}
              >
                {user.email || user.phone || 'Belum ada kontak akun'}
              </Text>
              <View style={styles.verifyRow}>
                <Badge variant={verifyBadge.variant} icon={verifyBadge.icon}>
                  {verifyBadge.label}
                </Badge>
              </View>
            </View>
          </View>

          {user.bio ? (
            <Text style={[Typography.body2, { color: colors.textSecondary }]}>
              {user.bio}
            </Text>
          ) : null}

          <View style={styles.identityActions}>
            <Button
              title="Edit profil"
              variant="outline"
              size="sm"
              icon="pencil-outline"
              onPress={() => setEditOpen(true)}
              style={{ flex: 1 }}
            />
            {user.verificationLevel < 3 ? (
              <Button
                title="Tingkatkan verifikasi"
                variant="secondary"
                size="sm"
                icon="shield-check-outline"
                onPress={() => navigation.navigate('VerifyIdentity')}
                style={{ flex: 1 }}
              />
            ) : null}
          </View>

          {/* Real Account Summary Strip */}
          <View
            style={[
              styles.summaryStrip,
              { borderTopColor: colors.borderLight },
            ]}
          >
            <View style={styles.summaryCell}>
              <Text style={[styles.summaryNum, { color: colors.text }]}>
                {history.length}
              </Text>
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                Pendakian
              </Text>
            </View>
            <View
              style={[styles.summaryDiv, { backgroundColor: colors.borderLight }]}
            />
            <View style={styles.summaryCell}>
              <Text style={[styles.summaryNum, { color: colors.text }]}>
                {completedCount}
              </Text>
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                Selesai
              </Text>
            </View>
            <View
              style={[styles.summaryDiv, { backgroundColor: colors.borderLight }]}
            />
            <View style={styles.summaryCell}>
              <Text style={[styles.summaryNum, { color: colors.text }]}>
                {user.verificationLevel}/3
              </Text>
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                Verifikasi
              </Text>
            </View>
          </View>
        </Card>

        {/* Skill Level */}
        <View style={styles.section}>
          <SectionHeader
            title="Level keterampilan"
            subtitle="Menyesuaikan kesiapan jalur pendakian"
          />
          <View style={styles.skillGrid}>
            {SKILL_OPTIONS.map((opt) => {
              const active = user.skillLevel === opt.level;
              return (
                <TouchableOpacity
                  key={opt.level}
                  style={[
                    styles.skillTile,
                    {
                      backgroundColor: active
                        ? colors.primaryFaded
                        : colors.surface,
                      borderColor: active ? colors.primary : colors.border,
                      borderWidth: active ? 1.5 : 1,
                    },
                  ]}
                  onPress={() => handleSkillChange(opt.level)}
                  activeOpacity={0.78}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                >
                  <View style={styles.skillTop}>
                    <Icon
                      name={opt.icon}
                      size={19}
                      color={active ? colors.primary : colors.textSecondary}
                    />
                    {active ? (
                      <Icon name="check-circle" size={16} color={colors.primary} />
                    ) : null}
                  </View>
                  <Text
                    style={[
                      Typography.subtitle2,
                      { color: active ? colors.primary : colors.text },
                    ]}
                  >
                    {opt.label}
                  </Text>
                  <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                    {opt.desc}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Emergency Contacts */}
        <View style={styles.section}>
          <SectionHeader
            title="Kontak darurat"
            subtitle="Dihubungi saat SOS diaktifkan"
            actionLabel="Tambah"
            onAction={() => openContactModal()}
          />
          {contacts.length === 0 ? (
            <EmptyState
              icon="account-heart-outline"
              title="Belum ada kontak darurat"
              message="Tambahkan minimal satu nomor keluarga atau kerabat sebelum mendaki."
              actionLabel="Tambah kontak"
              onAction={() => openContactModal()}
              compact
            />
          ) : (
            <Card padded={false} style={styles.listCard}>
              {contacts.map((c, idx) => (
                <View
                  key={c.id || `${c.phone}-${idx}`}
                  style={[
                    styles.infoRow,
                    idx > 0 && {
                      borderTopWidth: 1,
                      borderTopColor: colors.borderLight,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.rowIcon,
                      { backgroundColor: colors.dangerFaded },
                    ]}
                  >
                    <Icon
                      name="phone-alert"
                      size={18}
                      color={colors.dangerText}
                    />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      style={[Typography.subtitle2, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {c.name}
                    </Text>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      {c.relationship} · {c.phone}
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => openContactModal(c)}
                    style={styles.smallIconBtn}
                    accessibilityRole="button"
                    accessibilityLabel={`Ubah kontak ${c.name}`}
                  >
                    <Icon
                      name="pencil-outline"
                      size={18}
                      color={colors.textSecondary}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleDeleteContact(c.id)}
                    style={styles.smallIconBtn}
                    accessibilityRole="button"
                    accessibilityLabel={`Hapus kontak ${c.name}`}
                  >
                    <Icon
                      name="delete-outline"
                      size={18}
                      color={colors.dangerText}
                    />
                  </TouchableOpacity>
                </View>
              ))}
            </Card>
          )}
        </View>

        {/* Medical Info */}
        <View style={styles.section}>
          <SectionHeader
            title="Informasi medis"
            subtitle="Hanya untuk kebutuhan darurat dan SAR"
            actionLabel="Ubah"
            onAction={() => setMedicalOpen(true)}
          />
          <Card padded={false} style={styles.listCard}>
            {[
              {
                label: 'Golongan darah',
                value: medical?.bloodType || 'Belum diisi',
                icon: 'water-outline',
              },
              {
                label: 'Alergi',
                value: medical?.allergies?.length
                  ? medical.allergies.join(', ')
                  : 'Belum diisi',
                icon: 'alert-circle-outline',
              },
              {
                label: 'Kondisi medis',
                value: medical?.conditions?.length
                  ? medical.conditions.join(', ')
                  : 'Belum diisi',
                icon: 'heart-pulse',
              },
              {
                label: 'Obat rutin',
                value: medical?.medications?.length
                  ? medical.medications.join(', ')
                  : 'Belum diisi',
                icon: 'pill',
              },
            ].map((row, idx) => (
              <TouchableOpacity
                key={row.label}
                style={[
                  styles.infoRow,
                  idx > 0 && {
                    borderTopWidth: 1,
                    borderTopColor: colors.borderLight,
                  },
                ]}
                onPress={() => setMedicalOpen(true)}
                activeOpacity={0.75}
              >
                <View
                  style={[
                    styles.rowIcon,
                    { backgroundColor: colors.infoFaded },
                  ]}
                >
                  <Icon name={row.icon} size={18} color={colors.infoText} />
                </View>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                    {row.label}
                  </Text>
                  <Text
                    style={[
                      Typography.subtitle2,
                      {
                        color:
                          row.value === 'Belum diisi'
                            ? colors.textTertiary
                            : colors.text,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {row.value}
                  </Text>
                </View>
                <Icon
                  name="chevron-right"
                  size={18}
                  color={colors.textTertiary}
                />
              </TouchableOpacity>
            ))}
          </Card>
        </View>

        {/* Verification Progress */}
        <View style={styles.section}>
          <SectionHeader
            title="Progres verifikasi"
            actionLabel={user.verificationLevel < 3 ? 'Lanjutkan' : undefined}
            onAction={
              user.verificationLevel < 3
                ? () => navigation.navigate('VerifyIdentity')
                : undefined
            }
          />
          <Card padded={false} style={styles.listCard}>
            {[
              { level: 1, title: 'Verifikasi dasar', desc: 'Email dan nomor telepon' },
              { level: 2, title: 'Verifikasi identitas', desc: 'Foto KTP dan selfie' },
              { level: 3, title: 'Lisensi pemandu', desc: 'Sertifikat resmi (opsional)' },
            ].map((step, idx) => {
              const done = user.verificationLevel >= step.level;
              return (
                <View
                  key={step.level}
                  style={[
                    styles.infoRow,
                    idx > 0 && {
                      borderTopWidth: 1,
                      borderTopColor: colors.borderLight,
                    },
                  ]}
                >
                  <Icon
                    name={done ? 'check-circle' : 'radiobox-blank'}
                    size={21}
                    color={done ? colors.success : colors.borderStrong}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={[Typography.subtitle2, { color: colors.text }]}>
                      Level {step.level}: {step.title}
                    </Text>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      {step.desc}
                    </Text>
                  </View>
                  {done ? <Badge variant="success">Selesai</Badge> : null}
                </View>
              );
            })}
          </Card>
        </View>

        {/* Trip History */}
        <View style={styles.section}>
          <SectionHeader title="Riwayat pendakian" />
          {history.length === 0 ? (
            <EmptyState
              icon="flag-checkered"
              title="Belum ada riwayat pendakian"
              message="Mulai check-in saat mendaki agar catatan perjalanan tersimpan di sini."
              actionLabel="Mulai Check-In"
              onAction={() =>
                navigation.navigate('CheckInOut', { mode: 'checkin' })
              }
              compact
            />
          ) : (
            <Card padded={false} style={styles.listCard}>
              {history.map((item, idx) => (
                <TouchableOpacity
                  key={item.id || `${item.mountainId}-${idx}`}
                  style={[
                    styles.infoRow,
                    idx > 0 && {
                      borderTopWidth: 1,
                      borderTopColor: colors.borderLight,
                    },
                  ]}
                  onPress={() =>
                    navigation.navigate('TripDetail', {
                      trip: {
                        id: item.id,
                        mountainName: item.mountainName,
                        route: item.route,
                        date: item.date,
                        status: item.completed ? 'completed' : 'active',
                      },
                    })
                  }
                  activeOpacity={0.75}
                >
                  <View
                    style={[
                      styles.rowIcon,
                      { backgroundColor: colors.secondaryFaded },
                    ]}
                  >
                    <Icon name="terrain" size={18} color={colors.secondary} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      style={[Typography.subtitle2, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {item.mountainName}
                    </Text>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      {[item.route, item.date].filter(Boolean).join(' · ')}
                    </Text>
                  </View>
                  <Badge variant={item.completed ? 'success' : 'info'}>
                    {item.completed ? 'Selesai' : 'Aktif'}
                  </Badge>
                </TouchableOpacity>
              ))}
            </Card>
          )}
        </View>
      </ScrollView>

      {/* Edit Profile Sheet */}
      <BottomSheetModal
        visible={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit profil"
        footer={
          <Button
            title="Simpan perubahan"
            size="lg"
            fullWidth
            loading={saving}
            onPress={handleSaveProfile}
          />
        }
      >
        <View style={styles.formStack}>
          <Input
            label="Nama lengkap"
            icon="account-outline"
            value={editName}
            onChangeText={setEditName}
            placeholder="Nama lengkap Anda"
          />
          <Input
            label="Nomor telepon"
            icon="phone-outline"
            keyboardType="phone-pad"
            value={editPhone}
            onChangeText={setEditPhone}
            placeholder="08xxxxxxxxxx"
          />
          <Input
            label="Bio singkat"
            value={editBio}
            onChangeText={setEditBio}
            placeholder="Tulis catatan singkat (opsional)"
            multiline
          />
        </View>
      </BottomSheetModal>

      {/* Emergency Contact Sheet */}
      <BottomSheetModal
        visible={contactOpen}
        onClose={() => setContactOpen(false)}
        title={editingContactId ? 'Ubah kontak darurat' : 'Tambah kontak darurat'}
        footer={
          <Button
            title="Simpan kontak"
            size="lg"
            fullWidth
            loading={saving}
            onPress={handleSaveContact}
          />
        }
      >
        <View style={styles.formStack}>
          <Input
            label="Nama kontak"
            icon="account-outline"
            value={contactName}
            onChangeText={setContactName}
            placeholder="Nama keluarga atau kerabat"
          />
          <Input
            label="Nomor telepon"
            icon="phone-outline"
            keyboardType="phone-pad"
            value={contactPhone}
            onChangeText={setContactPhone}
            placeholder="08xxxxxxxxxx"
          />
          <Input
            label="Hubungan"
            value={contactRelation}
            onChangeText={setContactRelation}
            placeholder="Contoh: Orang tua, Pasangan, Saudara"
          />
          {contactError ? (
            <ErrorMessage message={contactError} variant="inline" />
          ) : null}
        </View>
      </BottomSheetModal>

      {/* Medical Info Sheet */}
      <BottomSheetModal
        visible={medicalOpen}
        onClose={() => setMedicalOpen(false)}
        title="Informasi medis"
        subtitle="Disimpan untuk membantu tim medis saat darurat"
        footer={
          <Button
            title="Simpan informasi medis"
            size="lg"
            fullWidth
            loading={saving}
            onPress={handleSaveMedical}
          />
        }
      >
        <View style={styles.formStack}>
          <View style={styles.fieldGroup}>
            <Text style={[Typography.label, { color: colors.text }]}>
              Golongan darah
            </Text>
            <View style={styles.bloodGrid}>
              {BLOOD_TYPES.map((type) => {
                const active = bloodType === type;
                return (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.bloodBtn,
                      {
                        backgroundColor: active ? colors.primary : colors.muted,
                        borderColor: active ? colors.primary : colors.borderStrong,
                      },
                    ]}
                    onPress={() => setBloodType(active ? '' : type)}
                    activeOpacity={0.78}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <Text
                      style={[
                        Typography.buttonSmall,
                        { color: active ? colors.onPrimary : colors.text },
                      ]}
                    >
                      {type}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <Input
            label="Alergi (pisahkan dengan koma)"
            value={allergies}
            onChangeText={setAllergies}
            placeholder="Contoh: Debu, penisilin"
            multiline
          />
          <Input
            label="Kondisi medis"
            value={conditions}
            onChangeText={setConditions}
            placeholder="Contoh: Asma"
            multiline
          />
          <Input
            label="Obat rutin"
            value={medications}
            onChangeText={setMedications}
            placeholder="Contoh: Inhaler"
            multiline
          />
        </View>
      </BottomSheetModal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { justifyContent: 'center', padding: Spacing.screenPadding },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    minHeight: Spacing.headerHeight,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  iconBtn: {
    width: Spacing.minTap,
    height: Spacing.minTap,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Spacing.screenPadding,
    paddingBottom: Spacing.xxl,
    gap: Spacing.sectionGap,
  },
  identityCard: {
    gap: Spacing.md,
  },
  identityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatarWrap: {
    position: 'relative',
  },
  cameraBtn: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyRow: {
    marginTop: 2,
  },
  identityActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  summaryStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: Spacing.ms,
  },
  summaryCell: {
    flex: 1,
    alignItems: 'center',
  },
  summaryNum: {
    ...FontStyle.displayNum,
    fontSize: 22,
    lineHeight: 24,
    fontVariant: ['tabular-nums'],
  },
  summaryDiv: {
    width: 1,
    height: 28,
  },
  section: {},
  skillGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  skillTile: {
    width: '48.5%',
    flexGrow: 1,
    padding: Spacing.ms,
    borderRadius: BorderRadius.md,
    gap: 3,
    minHeight: 82,
  },
  skillTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  listCard: {
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.ms,
    minHeight: 58,
    gap: Spacing.ms,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  smallIconBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formStack: {
    gap: Spacing.md,
  },
  fieldGroup: {
    gap: Spacing.sm,
  },
  bloodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  bloodBtn: {
    width: '22.5%',
    flexGrow: 1,
    minHeight: 44,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default ProfileScreen;
