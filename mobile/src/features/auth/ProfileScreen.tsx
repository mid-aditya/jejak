import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

import { RootState, AppDispatch } from '../../shared/store';
import { updateProfile, type SkillLevel } from '../../shared/store/slices/authSlice';
import LoadingScreen from '../../shared/components/LoadingScreen';
import { Avatar, Card } from '../../shared/components/ui';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../config/theme';

const capitalize = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

const InfoRow: React.FC<{ icon: string; label: string; value: string }> = ({ icon, label, value }) => (
  <View style={styles.infoRow}>
    <Icon name={icon} size={16} color={Colors.textSecondary} style={styles.infoIcon} />
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
  </View>
);

const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { user, isLoading } = useSelector((state: RootState) => state.auth);
  const [isEditing, setIsEditing] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showMedicalModal, setShowMedicalModal] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || '',
    bio: user?.bio || '',
    skillLevel: user?.skillLevel || 'beginner',
  });
  const [emergencyContact, setEmergencyContact] = useState({
    id: user?.emergencyContacts?.[0]?.id || '',
    name: user?.emergencyContacts?.[0]?.name || '',
    phone: user?.emergencyContacts?.[0]?.phone || '',
    relationship: user?.emergencyContacts?.[0]?.relationship || '',
  });
  const [medicalInfo, setMedicalInfo] = useState({
    bloodType: user?.medicalInfo?.bloodType || '',
    allergies: (user?.medicalInfo?.allergies || []).join(', '),
    conditions: (user?.medicalInfo?.conditions || []).join(', '),
    medications: (user?.medicalInfo?.medications || []).join(', '),
  });

  const handleSave = async () => {
    // Sensitive fields (medicalInfo, emergencyContacts) are encrypted on the
    // wire by the api-client interceptor.
    dispatch(updateProfile({
      ...profileData,
      medicalInfo: {
        bloodType: medicalInfo.bloodType || undefined,
        allergies: medicalInfo.allergies.split(',').map(s => s.trim()).filter(Boolean),
        conditions: medicalInfo.conditions.split(',').map(s => s.trim()).filter(Boolean),
        medications: medicalInfo.medications.split(',').map(s => s.trim()).filter(Boolean),
      },
      emergencyContacts: [emergencyContact],
    }));
    setIsEditing(false);
    Alert.alert('Sukses', 'Profil berhasil diperbarui');
  };

  const handleAvatarPick = () => {
    Alert.alert('Ganti Foto', 'Pilih sumber foto', [
      { text: 'Kamera', onPress: () => {} },
      { text: 'Galeri', onPress: () => {} },
      { text: 'Batal', style: 'cancel' },
    ]);
  };

  const skillLevels: SkillLevel[] = ['beginner', 'intermediate', 'advanced', 'expert'];
  const badges = user?.badges?.length
    ? user.badges
    : [
        { id: '1', name: 'First Summit', icon: 'terrain' },
        { id: '2', name: 'Safety First', icon: 'check-decagram' },
        { id: '3', name: 'Eco Warrior', icon: 'leaf' },
      ];

  const tripHistory = [
    { id: 1, mountain: 'Gunung Gede', date: '2024-03-15', status: 'Selesai', height: 2958 },
    { id: 2, mountain: 'Gunung Rinjani', date: '2023-08-20', status: 'Selesai', height: 3726 },
  ];

  if (isLoading && !user) return <LoadingScreen />;

  const displayName = user?.fullName || 'Pendaki';
  const level = user?.verificationLevel ?? 0;

  const stats = [
    { label: 'Pendakian', value: String(tripHistory.length), icon: 'terrain', color: Colors.primary, bg: Colors.primaryFaded },
    { label: 'Lencana', value: String(badges.length), icon: 'trophy', color: Colors.accent, bg: Colors.accentFaded },
    { label: 'Level', value: String(level), icon: 'shield-check', color: Colors.info, bg: Colors.infoFaded },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Hero */}
      <View style={styles.hero}>
        <TouchableOpacity onPress={handleAvatarPick} activeOpacity={0.85}>
          <Avatar name={displayName} uri={user?.avatar} size={72} />
          <View style={styles.cameraBtn}>
            <Icon name="camera" size={14} color={Colors.textInverse} />
          </View>
        </TouchableOpacity>

        <View style={styles.heroInfo}>
          <Text style={styles.heroName} numberOfLines={1}>{displayName}</Text>
          {!!user?.email && <Text style={styles.heroEmail} numberOfLines={1}>{user.email}</Text>}
          <View style={styles.verifyPill}>
            <Icon name="shield-check" size={13} color={level ? Colors.primary : Colors.textTertiary} />
            <Text style={[styles.verifyText, { color: level ? Colors.primary : Colors.textSecondary }]}>
              {level ? `Terverifikasi · Lv ${level}` : 'Belum terverifikasi'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={() => navigation.navigate('Settings')}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Icon name="cog" size={22} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {stats.map(s => (
          <View key={s.label} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: s.bg }]}>
              <Icon name={s.icon} size={18} color={s.color} />
            </View>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Tentang */}
      <Card style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardTitle}>Tentang</Text>
          <TouchableOpacity onPress={() => setIsEditing(!isEditing)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Icon name={isEditing ? 'check' : 'pencil'} size={20} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {isEditing ? (
          <>
            <Text style={styles.label}>Nama</Text>
            <TextInput style={styles.input} value={profileData.fullName} onChangeText={t => setProfileData({ ...profileData, fullName: t })} placeholder="Nama Lengkap" placeholderTextColor={Colors.textTertiary} />
            <Text style={styles.label}>Bio</Text>
            <TextInput style={[styles.input, styles.multiline]} value={profileData.bio} onChangeText={t => setProfileData({ ...profileData, bio: t })} placeholder="Ceritakan tentangmu" placeholderTextColor={Colors.textTertiary} multiline />
            <Text style={styles.label}>Skill Level</Text>
            <View style={styles.chipRow}>
              {skillLevels.map(skill => {
                const active = profileData.skillLevel === skill;
                return (
                  <TouchableOpacity
                    key={skill}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setProfileData({ ...profileData, skillLevel: skill })}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>{capitalize(skill)}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
              <Text style={styles.saveBtnText}>Simpan Perubahan</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <InfoRow icon="account-edit" label="Bio" value={profileData.bio || 'Belum diisi'} />
            <InfoRow icon="hiking" label="Skill" value={capitalize(profileData.skillLevel)} />
            <InfoRow icon="phone" label="Telepon" value={user?.phone || 'Belum diisi'} />
          </>
        )}
      </Card>

      {/* Verifikasi */}
      <Card onPress={() => setShowUpgradeModal(true)} style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.rowInline}>
            <View style={[styles.statIcon, { backgroundColor: Colors.warningFaded }]}>
              <Icon name="shield-check" size={18} color={Colors.warning} />
            </View>
            <View>
              <Text style={styles.cardTitle}>Verifikasi</Text>
              <Text style={styles.cardSub}>Tingkatkan kepercayaan profilmu</Text>
            </View>
          </View>
          <Icon name="chevron-right" size={20} color={Colors.textTertiary} />
        </View>
        <View style={styles.verifyDots}>
          {[1, 2, 3].map(l => (
            <View key={l} style={[styles.verifyDot, level >= l && styles.verifyDotActive]} />
          ))}
        </View>
      </Card>

      {/* Kontak Darurat */}
      <Card style={styles.card}>
        <View style={styles.rowInline}>
          <View style={[styles.statIcon, { backgroundColor: Colors.dangerFaded }]}>
            <Icon name="account-heart" size={18} color={Colors.danger} />
          </View>
          <Text style={styles.cardTitle}>Kontak Darurat</Text>
        </View>
        <View style={styles.lockBanner}>
          <Icon name="lock" size={14} color={Colors.primary} />
          <Text style={styles.lockText}>Terenskripsi end-to-end</Text>
        </View>
        <TextInput style={styles.input} value={emergencyContact.name} onChangeText={t => setEmergencyContact({ ...emergencyContact, name: t })} placeholder="Nama Kontak" placeholderTextColor={Colors.textTertiary} />
        <TextInput style={styles.input} value={emergencyContact.phone} onChangeText={t => setEmergencyContact({ ...emergencyContact, phone: t })} placeholder="Nomor Telepon" placeholderTextColor={Colors.textTertiary} keyboardType="phone-pad" />
        <TextInput style={[styles.input, styles.inputLast]} value={emergencyContact.relationship} onChangeText={t => setEmergencyContact({ ...emergencyContact, relationship: t })} placeholder="Hubungan" placeholderTextColor={Colors.textTertiary} />
      </Card>

      {/* Info Medis */}
      <Card style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.rowInline}>
            <View style={[styles.statIcon, { backgroundColor: Colors.infoFaded }]}>
              <Icon name="heart-pulse" size={18} color={Colors.info} />
            </View>
            <Text style={styles.cardTitle}>Info Medis</Text>
          </View>
          <Switch
            value={showMedicalModal}
            onValueChange={setShowMedicalModal}
            trackColor={{ false: Colors.border, true: Colors.primary }}
            thumbColor={Colors.surface}
          />
        </View>
        {showMedicalModal && (
          <>
            <View style={styles.lockBanner}>
              <Icon name="lock" size={14} color={Colors.primary} />
              <Text style={styles.lockText}>Terenskripsi end-to-end</Text>
            </View>
            <TextInput style={styles.input} value={medicalInfo.bloodType} onChangeText={t => setMedicalInfo({ ...medicalInfo, bloodType: t })} placeholder="Golongan Darah" placeholderTextColor={Colors.textTertiary} />
            <TextInput style={[styles.input, styles.multiline]} value={medicalInfo.allergies} onChangeText={t => setMedicalInfo({ ...medicalInfo, allergies: t })} placeholder="Alergi" placeholderTextColor={Colors.textTertiary} multiline />
            <TextInput style={[styles.input, styles.multiline]} value={medicalInfo.conditions} onChangeText={t => setMedicalInfo({ ...medicalInfo, conditions: t })} placeholder="Kondisi Kesehatan" placeholderTextColor={Colors.textTertiary} multiline />
            <TextInput style={[styles.input, styles.multiline, styles.inputLast]} value={medicalInfo.medications} onChangeText={t => setMedicalInfo({ ...medicalInfo, medications: t })} placeholder="Obat yang Dikonsumsi" placeholderTextColor={Colors.textTertiary} multiline />
          </>
        )}
      </Card>

      {/* Lencana */}
      <Card style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardTitle}>Lencana</Text>
          <Text style={styles.cardSub}>{badges.length} diperoleh</Text>
        </View>
        <View style={styles.badgeGrid}>
          {badges.map((badge: any) => (
            <View key={badge.id} style={styles.badgeItem}>
              <View style={styles.badgeIconCircle}>
                <Icon name={badge.icon} size={26} color={Colors.primary} />
              </View>
              <Text style={styles.badgeName} numberOfLines={1}>{badge.name}</Text>
            </View>
          ))}
        </View>
      </Card>

      {/* Riwayat Pendakian */}
      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Riwayat Pendakian</Text>
        <View style={styles.tripList}>
          {tripHistory.map(trip => (
            <View key={trip.id} style={styles.tripRow}>
              <View style={styles.tripIconCircle}>
                <Icon name="terrain" size={20} color={Colors.primary} />
              </View>
              <View style={styles.tripInfo}>
                <Text style={styles.tripName}>{trip.mountain}</Text>
                <Text style={styles.tripMeta}>{trip.height} mdpl · {trip.date}</Text>
              </View>
              <View style={styles.tripStatusBadge}>
                <Text style={styles.tripStatus}>{trip.status}</Text>
              </View>
            </View>
          ))}
        </View>
      </Card>

      {/* Verification modal */}
      <Modal visible={showUpgradeModal} animationType="slide" transparent onRequestClose={() => setShowUpgradeModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Tingkatkan Verifikasi</Text>
            {[
              { level: 1, bg: Colors.badgeBronze, desc: 'Email & Phone verified', icon: 'email' },
              { level: 2, bg: Colors.badgeSilver, desc: 'KTP & Selfie verification', icon: 'card-account-details' },
              { level: 3, bg: Colors.badgeGold, desc: 'Guide / Certification', icon: 'certificate' },
            ].map(lv => (
              <View key={lv.level} style={styles.levelRow}>
                <View style={[styles.levelBadge, { backgroundColor: lv.bg }]}>
                  <Icon name={lv.icon} size={16} color={Colors.textInverse} />
                </View>
                <Text style={styles.levelDesc}>{lv.desc}</Text>
                {level >= lv.level && <Icon name="check-circle" size={20} color={Colors.success} />}
              </View>
            ))}
            <TouchableOpacity style={styles.closeBtn} onPress={() => setShowUpgradeModal(false)} activeOpacity={0.85}>
              <Text style={styles.closeBtnText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.screenPadding, paddingBottom: Spacing.xxl, gap: Spacing.md },

  // Hero
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    ...Shadows.sm,
  },
  cameraBtn: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.surface,
  },
  heroInfo: { flex: 1, gap: 2 },
  heroName: { ...Typography.h3, color: Colors.text, fontWeight: '800' },
  heroEmail: { ...Typography.caption, color: Colors.textSecondary },
  verifyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryFaded,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.round,
  },
  verifyText: { fontSize: 11, fontWeight: '700' },
  settingsBtn: { alignSelf: 'flex-start', padding: 4 },

  // Stats
  statsRow: { flexDirection: 'row', gap: Spacing.sm },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    ...Shadows.sm,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statValue: { ...Typography.h4, color: Colors.text, fontWeight: '800' },
  statLabel: { ...Typography.caption, color: Colors.textSecondary },

  // Cards
  card: { gap: Spacing.sm },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowInline: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  cardTitle: { ...Typography.subtitle2, color: Colors.text, fontWeight: '800', fontSize: 15 },
  cardSub: { ...Typography.caption, color: Colors.textSecondary },

  infoRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingVertical: 6 },
  infoIcon: { width: 18 },
  infoLabel: { ...Typography.caption, color: Colors.textSecondary, width: 64 },
  infoValue: { ...Typography.subtitle2, color: Colors.text, fontWeight: '600', flex: 1, textAlign: 'right' },

  label: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '700', marginBottom: 2 },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.text,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.muted,
  },
  inputLast: { marginBottom: 0 },
  multiline: { height: 72, textAlignVertical: 'top', paddingTop: 10 },

  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.sm },
  chip: {
    paddingVertical: 6,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.muted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { ...Typography.caption, color: Colors.text, fontWeight: '600' },
  chipTextActive: { color: Colors.textInverse },
  saveBtn: { backgroundColor: Colors.primary, paddingVertical: 12, borderRadius: BorderRadius.md, alignItems: 'center' },
  saveBtnText: { color: Colors.textInverse, fontWeight: '700', fontSize: 14 },

  verifyDots: { flexDirection: 'row', gap: 6, marginTop: Spacing.xs },
  verifyDot: { flex: 1, height: 6, borderRadius: 3, backgroundColor: Colors.borderLight },
  verifyDotActive: { backgroundColor: Colors.warning },

  lockBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primaryFaded,
    paddingVertical: 8,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.sm,
  },
  lockText: { ...Typography.caption, color: Colors.primary, fontWeight: '700' },

  badgeGrid: { flexDirection: 'row', gap: Spacing.md, marginTop: Spacing.xs },
  badgeItem: { alignItems: 'center', width: 72, gap: 4 },
  badgeIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeName: { ...Typography.caption, color: Colors.textSecondary, textAlign: 'center', fontWeight: '600' },

  tripList: { gap: Spacing.sm, marginTop: Spacing.xs },
  tripRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.muted,
    borderRadius: BorderRadius.md,
  },
  tripIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primaryFaded,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tripInfo: { flex: 1 },
  tripName: { ...Typography.subtitle2, color: Colors.text, fontWeight: '700' },
  tripMeta: { ...Typography.caption, color: Colors.textSecondary, marginTop: 2 },
  tripStatusBadge: { backgroundColor: Colors.successFaded, paddingHorizontal: 10, paddingVertical: 4, borderRadius: BorderRadius.round },
  tripStatus: { fontSize: 11, color: Colors.success, fontWeight: '700' },

  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
    gap: Spacing.sm,
  },
  modalHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, marginBottom: Spacing.sm },
  modalTitle: { ...Typography.h4, color: Colors.text, fontWeight: '800', marginBottom: Spacing.sm },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  levelBadge: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  levelDesc: { flex: 1, ...Typography.subtitle2, color: Colors.text, fontWeight: '600' },
  closeBtn: { backgroundColor: Colors.muted, paddingVertical: 12, borderRadius: BorderRadius.md, alignItems: 'center', marginTop: Spacing.md },
  closeBtnText: { color: Colors.text, fontWeight: '700', fontSize: 14 },
});

export default ProfileScreen;
