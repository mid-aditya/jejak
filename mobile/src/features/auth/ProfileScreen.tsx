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

const skillLevelConfig: Record<SkillLevel, { label: string; color: string; bg: string; icon: string }> = {
  beginner: { label: 'Pemula', color: Colors.success, bg: Colors.successFaded, icon: 'hiking' },
  intermediate: { label: 'Menengah', color: Colors.info, bg: Colors.infoFaded, icon: 'mountain' },
  advanced: { label: 'Mahir', color: Colors.warning, bg: Colors.warningFaded, icon: 'terrain' },
  expert: { label: 'Ahli', color: Colors.danger, bg: Colors.dangerFaded, icon: 'flag-checkered' },
};

const StatusBadge: React.FC<{ text: string; color: string; bg: string }> = ({ text, color, bg }) => (
  <View style={[styles.statusBadge, { backgroundColor: bg }]}>
    <Text style={[styles.statusText, { color }]}>{text}</Text>
  </View>
);

const StatItem: React.FC<{ label: string; value: string; icon: string; color: string; bg: string }> = ({
  label,
  value,
  icon,
  color,
  bg,
}) => (
  <View style={styles.statCard}>
    <View style={[styles.statIcon, { backgroundColor: bg }]}>
      <Icon name={icon} size={20} color={color} />
    </View>
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const InfoRow: React.FC<{ icon: string; label: string; value: string; iconColor?: string }> = ({
  icon,
  label,
  value,
  iconColor,
}) => (
  <View style={styles.infoRow}>
    <View style={[styles.infoIconWrapper, { backgroundColor: (iconColor || Colors.textSecondary) + '20' }]}>
      <Icon name={icon} size={18} color={iconColor || Colors.textSecondary} />
    </View>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={2}>{value || 'Belum diisi'}</Text>
    </View>
  </View>
);

const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  icon: string;
  iconBg: string;
  iconColor: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, icon, iconBg, iconColor, action }) => (
  <View style={styles.sectionHeader}>
    <View style={[styles.sectionIcon, { backgroundColor: iconBg }]}>
      <Icon name={icon} size={20} color={iconColor} />
    </View>
    <View style={styles.sectionText}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
    </View>
    {action}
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
    Alert.alert('Ganti Foto Profil', 'Pilih sumber foto', [
      { text: 'Kamera', onPress: () => {} },
      { text: 'Galeri', onPress: () => {} },
      { text: 'Batal', style: 'cancel' },
    ]);
  };

  const skillLevels: SkillLevel[] = ['beginner', 'intermediate', 'advanced', 'expert'];

  const tripHistory = [
    { id: 1, mountain: 'Gunung Gede', date: '2024-03-15', status: 'Selesai', height: 2958, color: Colors.success, bg: Colors.successFaded },
    { id: 2, mountain: 'Gunung Rinjani', date: '2023-08-20', status: 'Selesai', height: 3726, color: Colors.success, bg: Colors.successFaded },
  ];

  if (isLoading && !user) return <LoadingScreen />;

  const displayName = user?.fullName || 'Pendaki';
  const level = user?.verificationLevel ?? 0;
  const currentSkillConfig = skillLevelConfig[profileData.skillLevel as SkillLevel] || skillLevelConfig.beginner;

  const stats = [
    { label: 'Pendakian', value: String(tripHistory.length), icon: 'terrain', color: Colors.primary, bg: Colors.primaryFaded },
    { label: 'Level Verifikasi', value: String(level), icon: 'shield-check', color: Colors.info, bg: Colors.infoFaded },
    { label: 'Skill Level', value: currentSkillConfig.label, icon: currentSkillConfig.icon, color: currentSkillConfig.color, bg: currentSkillConfig.bg },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Hero Section */}
      <View style={styles.hero}>
        <TouchableOpacity onPress={handleAvatarPick} activeOpacity={0.85} style={styles.avatarWrapper}>
          <Avatar name={displayName} uri={user?.avatar} size={88} />
          <View style={styles.cameraBtn}>
            <Icon name="camera" size={16} color={Colors.textInverse} />
          </View>
        </TouchableOpacity>

        <View style={styles.heroInfo}>
          <Text style={styles.heroName}>{displayName}</Text>
          {!!user?.email && <Text style={styles.heroEmail}>{user.email}</Text>}
          <View style={styles.verifyPill}>
            <Icon name={level ? 'shield-check' : 'shield-outline'} size={12} color={level ? Colors.primary : Colors.textTertiary} />
            <Text style={[styles.verifyText, { color: level ? Colors.primary : Colors.textSecondary }]}>
              {level ? `Terverifikasi · Level ${level}` : 'Belum terverifikasi — Tingkatkan kepercayaan'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={() => navigation.navigate('Settings')}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Icon name="cog" size={24} color={Colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {stats.map(s => (
          <StatItem key={s.label} {...s} />
        ))}
      </View>

      {/* About Section */}
      <Card style={styles.card}>
        <SectionHeader
          title="Tentang Saya"
          subtitle={isEditing ? 'Edit informasi profil' : 'Informasi dasar profil pendaki'}
          icon="account-edit"
          iconBg={Colors.primaryFaded}
          iconColor={Colors.primary}
          action={
            <TouchableOpacity onPress={() => setIsEditing(!isEditing)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Icon name={isEditing ? 'check' : 'pencil'} size={20} color={Colors.primary} />
            </TouchableOpacity>
          }
        />

        {isEditing ? (
          <>
            <Text style={styles.label}>Nama Lengkap</Text>
            <TextInput
              style={styles.input}
              value={profileData.fullName}
              onChangeText={t => setProfileData({ ...profileData, fullName: t })}
              placeholder="Nama Lengkap"
              placeholderTextColor={Colors.textTertiary}
            />
            <Text style={styles.label}>Bio</Text>
            <TextInput
              style={[styles.input, styles.multiline]}
              value={profileData.bio}
              onChangeText={t => setProfileData({ ...profileData, bio: t })}
              placeholder="Ceritakan tentang pengalaman pendakianmu..."
              placeholderTextColor={Colors.textTertiary}
              multiline
            />
            <Text style={styles.label}>Skill Level</Text>
            <View style={styles.chipRow}>
              {skillLevels.map(skill => {
                const config = skillLevelConfig[skill];
                const active = profileData.skillLevel === skill;
                return (
                  <TouchableOpacity
                    key={skill}
                    style={[
                      styles.chip,
                      active && [styles.chipActive, { borderColor: config.color, backgroundColor: config.bg }],
                    ]}
                    onPress={() => setProfileData({ ...profileData, skillLevel: skill })}
                    activeOpacity={0.7}
                  >
                    <View style={styles.chipContent}>
                      <Icon name={config.icon} size={14} color={active ? config.color : Colors.textSecondary} style={styles.chipIcon} />
                      <Text style={[styles.chipText, active && { color: config.color, fontWeight: '700' }]}>{config.label}</Text>
                    </View>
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
            <InfoRow icon="account-edit" label="Bio" value={profileData.bio} iconColor={Colors.primary} />
            <InfoRow icon="hiking" label="Skill Level" value={currentSkillConfig.label} iconColor={currentSkillConfig.color} />
            <InfoRow icon="phone" label="Nomor Telepon" value={user?.phone || 'Belum diisi'} iconColor={Colors.info} />
            <InfoRow icon="email" label="Email" value={user?.email || 'Belum diisi'} iconColor={Colors.warning} />
          </>
        )}
      </Card>

      {/* Verification Section */}
      <Card style={styles.card} onPress={() => setShowUpgradeModal(true)}>
        <SectionHeader
          title="Verifikasi Identitas"
          subtitle="Tingkatkan kepercayaan dan akses fitur premium"
          icon="shield-check"
          iconBg={Colors.warningFaded}
          iconColor={Colors.warning}
          action={<Icon name="chevron-right" size={20} color={Colors.textTertiary} />}
        />
        <View style={styles.verifyProgress}>
          {[1, 2, 3].map(l => (
            <View key={l} style={styles.verifyStep}>
              <View style={[styles.verifyDot, level >= l && styles.verifyDotActive, { backgroundColor: level >= l ? Colors.success : Colors.border }]} />
              <View style={styles.verifyStepInfo}>
                <Text style={styles.verifyStepTitle}>
                  {l === 1 && 'Level 1: Email & Telepon'}
                  {l === 2 && 'Level 2: KTP & Selfie'}
                  {l === 3 && 'Level 3: Sertifikasi/Guide'}
                </Text>
                <Text style={[styles.verifyStepDesc, { color: level >= l ? Colors.textSecondary : Colors.textTertiary }]}>
                  {l === 1 && 'Verifikasi dasar akun'}
                  {l === 2 && 'Verifikasi identitas resmi'}
                  {l === 3 && 'Verifikasi keahlian pendakian'}
                </Text>
              </View>
              {level >= l && <Icon name="check-circle" size={20} color={Colors.success} />}
            </View>
          ))}
        </View>
      </Card>

      {/* Emergency Contact Section */}
      <Card style={styles.card}>
        <SectionHeader
          title="Kontak Darurat"
          subtitle="Akan dihubungi jika terjadi kecelakaan saat pendakian"
          icon="account-heart"
          iconBg={Colors.dangerFaded}
          iconColor={Colors.danger}
        />
        <View style={styles.lockBanner}>
          <Icon name="lock" size={14} color={Colors.primary} />
          <Text style={styles.lockText}>Terenskripsi end-to-end</Text>
        </View>
        <TextInput
          style={styles.input}
          value={emergencyContact.name}
          onChangeText={t => setEmergencyContact({ ...emergencyContact, name: t })}
          placeholder="Nama Kontak Darurat"
          placeholderTextColor={Colors.textTertiary}
        />
        <TextInput
          style={styles.input}
          value={emergencyContact.phone}
          onChangeText={t => setEmergencyContact({ ...emergencyContact, phone: t })}
          placeholder="Nomor Telepon (WhatsApp aktif)"
          placeholderTextColor={Colors.textTertiary}
          keyboardType="phone-pad"
        />
        <TextInput
          style={[styles.input, styles.inputLast]}
          value={emergencyContact.relationship}
          onChangeText={t => setEmergencyContact({ ...emergencyContact, relationship: t })}
          placeholder="Hubungan (Orang Tua, Suami/Istri, Saudara, dll)"
          placeholderTextColor={Colors.textTertiary}
        />
      </Card>

      {/* Medical Info Section */}
      <Card style={styles.card}>
        <SectionHeader
          title="Informasi Medis"
          subtitle="Bantu tim SAR dan medis dalam keadaan darurat"
          icon="heart-pulse"
          iconBg={Colors.infoFaded}
          iconColor={Colors.info}
          action={
            <Switch
              value={showMedicalModal}
              onValueChange={setShowMedicalModal}
              trackColor={{ false: Colors.border, true: Colors.primary }}
              thumbColor={Colors.surface}
            />
          }
        />
        {showMedicalModal && (
          <>
            <View style={styles.lockBanner}>
              <Icon name="lock" size={14} color={Colors.primary} />
              <Text style={styles.lockText}>Terenskripsi end-to-end — Hanya tim medis yang bisa akses</Text>
            </View>
            <TextInput
              style={styles.input}
              value={medicalInfo.bloodType}
              onChangeText={t => setMedicalInfo({ ...medicalInfo, bloodType: t })}
              placeholder="Golongan Darah (A+, B-, O+, AB+, dll)"
              placeholderTextColor={Colors.textTertiary}
            />
            <TextInput
              style={[styles.input, styles.multiline]}
              value={medicalInfo.allergies}
              onChangeText={t => setMedicalInfo({ ...medicalInfo, allergies: t })}
              placeholder="Alergi (Obat, Makanan, Serangga, dll) — Pisahkan dengan koma"
              placeholderTextColor={Colors.textTertiary}
              multiline
            />
            <TextInput
              style={[styles.input, styles.multiline]}
              value={medicalInfo.conditions}
              onChangeText={t => setMedicalInfo({ ...medicalInfo, conditions: t })}
              placeholder="Kondisi Kesehatan (Asma, Diabetes, Hipertensi, dll) — Pisahkan dengan koma"
              placeholderTextColor={Colors.textTertiary}
              multiline
            />
            <TextInput
              style={[styles.input, styles.multiline, styles.inputLast]}
              value={medicalInfo.medications}
              onChangeText={t => setMedicalInfo({ ...medicalInfo, medications: t })}
              placeholder="Obat yang Dikonsumsi Rutin — Pisahkan dengan koma"
              placeholderTextColor={Colors.textTertiary}
              multiline
            />
          </>
        )}
      </Card>

      {/* Climbing History Section */}
      <Card style={styles.card}>
        <SectionHeader
          title="Riwayat Pendakian"
          subtitle={`${tripHistory.length} gunung sudah didaki`}
          icon="terrain"
          iconBg={Colors.primaryFaded}
          iconColor={Colors.primary}
        />
        <View style={styles.tripList}>
          {tripHistory.map(trip => (
            <TouchableOpacity key={trip.id} style={styles.tripRow} activeOpacity={0.7}>
              <View style={[styles.tripIconCircle, { backgroundColor: trip.bg }]}>
                <Icon name="terrain" size={22} color={trip.color} />
              </View>
              <View style={styles.tripInfo}>
                <Text style={styles.tripName}>{trip.mountain}</Text>
                <Text style={styles.tripMeta}>{trip.height} mdpl · {trip.date}</Text>
              </View>
              <StatusBadge text={trip.status} color={trip.color} bg={trip.bg} />
            </TouchableOpacity>
          ))}
          {tripHistory.length === 0 && (
            <View style={styles.emptyState}>
              <Icon name="terrain" size={32} color={Colors.textTertiary} />
              <Text style={styles.emptyText}>Belum ada riwayat pendakian</Text>
              <Text style={styles.emptySubText}>Mulai rencanakan pendakian pertama mu di tab Peta</Text>
            </View>
          )}
        </View>
      </Card>

      {/* Verification Modal */}
      <Modal visible={showUpgradeModal} animationType="slide" transparent onRequestClose={() => setShowUpgradeModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Tingkatkan Verifikasi</Text>
            <Text style={styles.modalSubtitle}>Verifikasi level lebih tinggi membuka akses ke gunung terbatas dan fitur premium</Text>
            {[
              { level: 1, bg: Colors.badgeBronze, desc: 'Email & Telepon terverifikasi', icon: 'email', title: 'Bronze' },
              { level: 2, bg: Colors.badgeSilver, desc: 'KTP & Selfie verifikasi', icon: 'card-account-details', title: 'Silver' },
              { level: 3, bg: Colors.badgeGold, desc: 'Sertifikasi Guide / Porter', icon: 'certificate', title: 'Gold' },
            ].map(lv => (
              <View key={lv.level} style={styles.levelRow}>
                <View style={[styles.levelBadge, { backgroundColor: lv.bg }]}>
                  <Icon name={lv.icon} size={18} color={Colors.textInverse} />
                </View>
                <View style={styles.levelInfo}>
                  <Text style={styles.levelTitle}>{lv.title}</Text>
                  <Text style={styles.levelDesc}>{lv.desc}</Text>
                </View>
                {level >= lv.level ? (
                  <Icon name="check-circle" size={24} color={Colors.success} />
                ) : (
                  <Text style={[styles.levelLocked, { color: Colors.textTertiary }]}>Terkunci</Text>
                )}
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
  content: { padding: Spacing.screenPadding, paddingBottom: Spacing.xxl, gap: Spacing.lg },

  // Hero
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.md,
    ...Shadows.md,
  },
  avatarWrapper: { position: 'relative', flexShrink: 0 },
  cameraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.surface,
  },
  heroInfo: { flex: 1, gap: 4 },
  heroName: { ...Typography.h3, color: Colors.text, fontWeight: '800' },
  heroEmail: { ...Typography.caption, color: Colors.textSecondary },
  verifyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
    alignSelf: 'flex-start',
    backgroundColor: Colors.primaryFaded,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  verifyText: { fontSize: 11, fontWeight: '700' },
  settingsBtn: { alignSelf: 'flex-start', padding: 4 },

  // Stats Grid
  statsGrid: { flexDirection: 'row', gap: Spacing.sm },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    ...Shadows.sm,
  },
  statIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statValue: { ...Typography.h3, color: Colors.text, fontWeight: '800' },
  statLabel: { ...Typography.caption, color: Colors.textSecondary },

  // Cards
  card: { gap: Spacing.md, padding: Spacing.md },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
  },
  sectionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  sectionText: { flex: 1, gap: 2 },
  sectionTitle: { ...Typography.subtitle1, color: Colors.text, fontWeight: '700' },
  sectionSubtitle: { ...Typography.caption, color: Colors.textSecondary },

  // Info Rows
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md, paddingVertical: Spacing.xs },
  infoIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  infoContent: { flex: 1, gap: 2 },
  infoLabel: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600' },
  infoValue: { ...Typography.body2, color: Colors.text },

  // Form
  label: { ...Typography.caption, color: Colors.textSecondary, fontWeight: '600', marginBottom: 4, marginTop: Spacing.xs },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.surface,
    marginBottom: Spacing.sm,
  },
  inputLast: { marginBottom: 0 },
  multiline: { height: 80, textAlignVertical: 'top', paddingTop: Spacing.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, marginBottom: Spacing.sm },
  chip: {
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.muted,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: { backgroundColor: Colors.primaryFaded, borderColor: Colors.primary },
  chipContent: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  chipIcon: { marginTop: 1 },
  chipText: { ...Typography.body2, color: Colors.text, fontWeight: '500' },
  saveBtn: { backgroundColor: Colors.primary, paddingVertical: Spacing.sm, borderRadius: BorderRadius.md, alignItems: 'center', marginTop: Spacing.xs },
  saveBtnText: { color: Colors.textInverse, fontWeight: '700', fontSize: 16 },

  // Lock Banner
  lockBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    backgroundColor: Colors.primaryFaded,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  lockText: { ...Typography.caption, color: Colors.primary, fontWeight: '600' },

  // Verify Progress
  verifyProgress: { marginTop: Spacing.xs },
  verifyStep: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.xs },
  verifyDot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: Colors.border, flexShrink: 0 },
  verifyDotActive: { borderColor: Colors.success, backgroundColor: Colors.success },
  verifyStepInfo: { flex: 1, gap: 2 },
  verifyStepTitle: { ...Typography.body2, color: Colors.text, fontWeight: '600' },
  verifyStepDesc: { ...Typography.caption },

  // Trip List
  tripList: { gap: Spacing.sm },
  tripRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.sm,
    backgroundColor: Colors.muted,
    borderRadius: BorderRadius.md,
  },
  tripIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tripInfo: { flex: 1, gap: 2 },
  tripName: { ...Typography.body1, color: Colors.text, fontWeight: '600' },
  tripMeta: { ...Typography.caption, color: Colors.textSecondary },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  statusText: { ...Typography.caption, fontWeight: '700' },

  // Empty State
  emptyState: { alignItems: 'center', paddingVertical: Spacing.xl, gap: Spacing.sm },
  emptyText: { ...Typography.subtitle2, color: Colors.text, fontWeight: '600' },
  emptySubText: { ...Typography.caption, color: Colors.textSecondary, textAlign: 'center' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
    gap: Spacing.md,
    ...Shadows.xl,
  },
  modalHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  modalTitle: { ...Typography.h3, color: Colors.text, fontWeight: '800', textAlign: 'center' },
  modalSubtitle: { ...Typography.body2, color: Colors.textSecondary, textAlign: 'center' },
  levelRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: Colors.borderLight },
  levelBadge: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center', flexShrink: 0 },
  levelInfo: { flex: 1, gap: 2 },
  levelTitle: { ...Typography.body1, color: Colors.text, fontWeight: '700' },
  levelDesc: { ...Typography.caption, color: Colors.textSecondary },
  levelLocked: { ...Typography.caption, fontWeight: '600' },
  closeBtn: { backgroundColor: Colors.primary, paddingVertical: Spacing.md, borderRadius: BorderRadius.md, alignItems: 'center', marginTop: Spacing.md },
  closeBtnText: { color: Colors.textInverse, fontWeight: '700', fontSize: 16 },
});

export default ProfileScreen;