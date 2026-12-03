import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
} from '../../config/theme';
import { Card, Button, Input, Chip } from '../../shared/components/ui';
import { useAppSelector, useAppDispatch } from '../../shared/store';
import { updateProfile, User } from '../../shared/store/slices/authSlice';
import type { RootState } from '../../shared/store';

const skillLevelConfig = {
  beginner: { label: 'Pemula', color: '#16A34A', bg: '#DCFCE7', icon: 'hiking' },
  intermediate: { label: 'Menengah', color: '#F59E0B', bg: '#FEF3C7', icon: 'mountain' },
  advanced: { label: 'Mahir', color: '#EA580C', bg: '#FFEDD5', icon: 'terrain' },
  expert: { label: 'Ahli', color: '#DC2626', bg: '#FEE2E2', icon: 'alert-octagon' },
};

const StatusBadge: React.FC<{ label: string; color: string; bg: string; icon: string }> = ({
  label,
  color,
  bg,
  icon,
}) => (
  <View style={[styles.statusBadge, { backgroundColor: bg }]}>
    <Icon name={icon} size={12} color={color} style={styles.badgeIcon} />
    <Text style={[styles.badgeText, { color }]}>{label}</Text>
  </View>
);

const StatCard: React.FC<{
  label: string;
  value: string;
  icon: string;
  color: string;
  bg: string;
  onPress?: () => void;
}> = ({ label, value, icon, color, bg, onPress }) => (
  <TouchableOpacity
    style={[styles.statCard, { backgroundColor: bg }, onPress && styles.statCardPressable]}
    onPress={onPress}
    activeOpacity={0.8}
  >
    <View style={[styles.statIconWrapper, { backgroundColor: color }]}>
      <Icon name={icon} size={20} color={Colors.textInverse} />
    </View>
    <Text style={[styles.statValue, { color }]}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </TouchableOpacity>
);

const SectionHeader: React.FC<{
  title: string;
  subtitle?: string;
  icon?: string;
  iconColor?: string;
  iconBg?: string;
  action?: React.ReactNode;
}> = ({ title, subtitle, icon, iconColor = Colors.primary, iconBg = Colors.primaryFaded, action }) => (
  <View style={styles.sectionHeader}>
    <View style={styles.sectionHeaderLeft}>
      {icon && (
        <View style={[styles.sectionIconWrapper, { backgroundColor: iconBg }]}>
          <Icon name={icon} size={20} color={iconColor} />
        </View>
      )}
      <View style={styles.sectionTextWrapper}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {subtitle && <Text style={styles.sectionSubtitle}>{subtitle}</Text>}
      </View>
    </View>
    {action}
  </View>
);

const InfoRow: React.FC<{
  icon: string;
  iconColor: string;
  iconBg: string;
  label: string;
  value: string;
  editable?: boolean;
  onPress?: () => void;
}> = ({ icon, iconColor, iconBg, label, value, editable, onPress }) => (
  <TouchableOpacity
    style={[
      styles.infoRow,
      onPress && styles.infoRowPressable,
      editable && styles.infoRowEditable,
    ]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={[styles.infoIconWrapper, { backgroundColor: iconBg }]}>
      <Icon name={icon} size={20} color={iconColor} />
    </View>
    <View style={styles.infoContent}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>
        {value || (editable ? 'Tambahkan' : '—')}
      </Text>
    </View>
    {editable && (
      <Icon name="chevron-right" size={20} color={Colors.textTertiary} style={styles.chevron} />
    )}
  </TouchableOpacity>
);

const SkillChip: React.FC<{
  level: keyof typeof skillLevelConfig;
  active: boolean;
  onPress: () => void;
}> = ({ level, active, onPress }) => {
  const config = skillLevelConfig[level];
  return (
    <TouchableOpacity
      style={[
        styles.skillChip,
        active && [styles.skillChipActive, { borderColor: config.color, backgroundColor: config.bg }],
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.skillChipContent}>
        <Icon name={config.icon} size={16} color={active ? config.color : Colors.textTertiary} />
        <Text
          style={[
            styles.skillChipText,
            active && { color: config.color, fontWeight: '700' },
          ]}
        >
          {config.label}
        </Text>
      </View>
      {active && <View style={[styles.activeDot, { backgroundColor: config.color }]} />}
    </TouchableOpacity>
  );
};

const TripRow: React.FC<{
  id: string;
  mountain: string;
  date: string;
  status: string;
  elevation: number;
  color: string;
  bg: string;
  onPress: () => void;
}> = ({ mountain, date, status, elevation, color, bg, onPress }) => (
  <TouchableOpacity style={styles.tripRow} onPress={onPress} activeOpacity={0.7}>
    <View style={[styles.tripIconCircle, { backgroundColor: bg }]}>
      <Icon name="mountain" size={20} color={color} />
    </View>
    <View style={styles.tripInfo}>
      <Text style={styles.tripName}>{mountain}</Text>
      <View style={styles.tripMeta}>
        <Text style={styles.tripMetaText}>{date}</Text>
        <Text style={styles.tripMetaDot}>&bull;</Text>
        <Text style={styles.tripMetaText}>{elevation} mdpl</Text>
      </View>
    </View>
    <View style={[styles.statusBadge, { backgroundColor: bg }]}>
      <Text style={[styles.statusText, { color }]}>{status}</Text>
    </View>
  </TouchableOpacity>
);

interface ProfileScreenProps {
  navigation: any;
}

const ProfileScreen = ({ navigation }: ProfileScreenProps) => {
  const user = useAppSelector((state: RootState) => state.auth.user);
  const dispatch = useAppDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [showSkillModal, setShowSkillModal] = useState(false);
  const [showMedicalModal, setShowMedicalModal] = useState(false);
  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || '',
    bio: user?.bio || '',
    skillLevel: user?.skillLevel || 'beginner',
  });
  const emergencyContact = user?.emergencyContacts?.[0] || { id: '1', name: '', phone: '', relationship: '' };
  const [emergencyContactState, setEmergencyContactState] = useState(emergencyContact);
  const medicalInfo = user?.medicalInfo || {};
  const [medicalInfoState, setMedicalInfoState] = useState({
    bloodType: medicalInfo?.bloodType || '',
    allergies: medicalInfo?.allergies?.join(', ') || '',
    conditions: medicalInfo?.conditions?.join(', ') || '',
    medications: medicalInfo?.medications?.join(', ') || '',
  });

  const displayName = user?.fullName || 'Pendakiking';
  const level = user?.skillLevel || 'beginner';
  const currentSkillConfig = skillLevelConfig[level as keyof typeof skillLevelConfig];

  const stats = [
    { label: 'Gunung', value: '12', icon: 'mountain', color: Colors.primary, bg: Colors.primaryFaded },
    { label: 'Total Ketinggian', value: '28.456', icon: 'terrain', color: Colors.accent, bg: Colors.accentFaded },
    { label: 'Trip Selesai', value: '8', icon: 'check-circle', color: Colors.success, bg: Colors.successFaded },
  ];

  const skillLevels = [
    { level: 'beginner' as const, label: 'Pemula', desc: 'Gunung <2000mdpl, rute populer' },
    { level: 'intermediate' as const, label: 'Menengah', desc: 'Gunung 2000-3000mdpl, butuh stamina' },
    { level: 'advanced' as const, label: 'Mahir', desc: 'Gunung 3000mdpl+, teknis, cuaca ekstrem' },
    { level: 'expert' as const, label: 'Ahli', desc: 'Eksplorasi, puncak tak ternama, SAR' },
  ];

  const tripHistory = [
    { id: '1', mountain: 'Gunung Rinjani', date: '15 Mar 2024', status: 'Selesai', elevation: 3726, color: Colors.success, bg: Colors.successFaded },
    { id: '2', mountain: 'Gunung Semeru', date: '22 Jan 2024', status: 'Selesai', elevation: 3676, color: Colors.success, bg: Colors.successFaded },
    { id: '3', mountain: 'Gunung Kerinci', date: '10 Des 2023', status: 'Selesai', elevation: 3805, color: Colors.success, bg: Colors.successFaded },
    { id: '4', mountain: 'Gunung Merbabu', date: '5 Okt 2023', status: 'Selesai', elevation: 3145, color: Colors.success, bg: Colors.successFaded },
    { id: '5', mountain: 'Gunung Gede', date: '20 Agu 2023', status: 'Selesai', elevation: 2958, color: Colors.success, bg: Colors.successFaded },
    { id: '6', mountain: 'Gunung Prau', date: '12 Jun 2023', status: 'Selesai', elevation: 2565, color: Colors.success, bg: Colors.successFaded },
  ];

  const handleSave = useCallback(() => {
    dispatch(
      updateProfile({
        fullName: profileData.fullName,
        bio: profileData.bio,
        skillLevel: profileData.skillLevel,
        emergencyContacts: [emergencyContactState],
        medicalInfo: {
          bloodType: medicalInfoState.bloodType,
          allergies: medicalInfoState.allergies.split(',').map(s => s.trim()).filter(Boolean),
          conditions: medicalInfoState.conditions.split(',').map(s => s.trim()).filter(Boolean),
          medications: medicalInfoState.medications.split(',').map(s => s.trim()).filter(Boolean),
        },
      }),
    );
    setIsEditing(false);
    Alert.alert('Tersimpan', 'Profil berhasil diperbarui');
  }, [dispatch, profileData, emergencyContactState, medicalInfoState]);

  const handleAvatarPick = () => {
    Alert.alert('Ganti Foto Profil', 'Pilih sumber foto', [
      { text: 'Kamera', onPress: () => {} },
      { text: 'Galeri', onPress: () => {} },
      { text: 'Batal', style: 'cancel' },
    ]);
  };

  const handleSkillSelect = (level: keyof typeof skillLevelConfig) => {
    setProfileData((prev) => ({ ...prev, skillLevel: level }));
    setShowSkillModal(false);
  };

  if (!user) {
    return (
      <View style={styles.container}>
        <View style={styles.emptyState}>
          <Icon name="account-outline" size={64} color={Colors.textTertiary} />
          <Text style={styles.emptyText}>Belum Login</Text>
          <Text style={styles.emptySubText}>Silakan login untuk melihat profil</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}
      >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero Section */}
        <View style={styles.hero}>
          <View style={styles.avatarWrapper}>
            <Image
              source={{
                uri: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=16A34A&color=fff&size=120`,
              }}
              style={styles.avatar}
            />
            <TouchableOpacity style={styles.cameraBtn} onPress={handleAvatarPick} activeOpacity={0.8}>
              <Icon name="camera" size={20} color={Colors.textInverse} />
            </TouchableOpacity>
          </View>
          <View style={styles.heroInfo}>
            <Text style={styles.heroName}>{displayName}</Text>
            <Text style={styles.heroEmail}>{user.email || user.phone || 'Tidak ada email/telepon'}</Text>
            <View style={styles.verifyRow}>
              <StatusBadge
                label={user.verificationLevel >= 3 ? 'Terverifikasi' : user.verificationLevel >= 2 ? 'Level 2' : user.verificationLevel >= 1 ? 'Level 1' : 'Belum Verifikasi'}
                color={user.verificationLevel >= 3 ? Colors.success : user.verificationLevel >= 2 ? Colors.info : user.verificationLevel >= 1 ? Colors.warning : Colors.textSecondary}
                bg={user.verificationLevel >= 3 ? Colors.successFaded : user.verificationLevel >= 2 ? Colors.infoFaded : user.verificationLevel >= 1 ? Colors.warningFaded : Colors.muted}
                icon={user.verificationLevel >= 3 ? 'shield-check' : user.verificationLevel >= 2 ? 'shield-outline' : user.verificationLevel >= 1 ? 'shield-half' : 'shield-off'}
              />
              {user.verificationLevel < 3 && (
                <TouchableOpacity
                  style={styles.upgradeBtn}
                  onPress={() => setShowSkillModal(true)}
                  activeOpacity={0.8}
                >
                  <Icon name="shield-plus" size={14} color={Colors.primary} />
                  <Text style={styles.upgradeBtnText}>Upgrade Verifikasi</Text>
                </TouchableOpacity>
              )}
            </View>
            {isEditing && (
              <Button title="Simpan Perubahan" onPress={handleSave} style={styles.saveBtnHero} />
            )}
          </View>
          {!isEditing && (
            <TouchableOpacity
              style={styles.settingsBtn}
              onPress={() => navigation.navigate('Settings')}
              activeOpacity={0.8}
            >
              <Ionicons name="settings-outline" size={24} color={Colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {stats.map((stat, i) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </View>

        {/* Skill Level */}
        <SectionHeader
          title="Level Keterampilan"
          subtitle="Tingkat keahlian pendakian Anda"
          icon="trophy"
          action={
            <TouchableOpacity
              onPress={() => setShowSkillModal(true)}
              activeOpacity={0.7}
              style={styles.editLink}
            >
              <Icon name="pencil" size={16} color={Colors.primary} />
              <Text style={styles.editLinkText}>Ubah</Text>
            </TouchableOpacity>
          }
        />
        <View style={styles.skillCard}>
          <View style={styles.currentSkill}>
            <View style={[styles.currentSkillBadge, { backgroundColor: currentSkillConfig.bg }]}>
              <Icon name={currentSkillConfig.icon} size={24} color={currentSkillConfig.color} />
            </View>
            <View style={styles.currentSkillInfo}>
              <Text style={styles.currentSkillLabel}>Level Saat Ini</Text>
              <Text style={[styles.currentSkillValue, { color: currentSkillConfig.color }]}>
                {currentSkillConfig.label}
              </Text>
            </View>
          </View>
          <View style={styles.skillChips}>
            {Object.keys(skillLevelConfig).map((key) => (
              <SkillChip
                key={key}
                level={key as keyof typeof skillLevelConfig}
                active={profileData.skillLevel === key}
                onPress={() => handleSkillSelect(key as keyof typeof skillLevelConfig)}
              />
            ))}
          </View>
        </View>

        {/* Emergency Contact */}
        <SectionHeader
          title="Kontak Darurat"
          subtitle="Akan dihubungi saat SOS diaktifkan"
          icon="phone-alert"
          iconColor={Colors.danger}
          iconBg={Colors.dangerFaded}
        />
        <Card style={styles.card}>
          <InfoRow
            icon="account-heart"
            iconColor={Colors.danger}
            iconBg={Colors.dangerFaded}
            label="Nama"
            value={emergencyContactState.name}
            editable={isEditing}
            onPress={() => {
              isEditing &&
              Alert.prompt('Nama Kontak', '', (text) => setEmergencyContactState({ ...emergencyContactState, name: text }));
            }}
          />
          <InfoRow
            icon="phone"
            iconColor={Colors.info}
            iconBg={Colors.infoFaded}
            label="Telepon"
            value={emergencyContactState.phone}
            editable={isEditing}
            onPress={() => {
              isEditing &&
              Alert.prompt('Nomor Telepon', '', (text) => setEmergencyContactState({ ...emergencyContactState, phone: text }), 'plain-text');
            }}
          />
          <InfoRow
            icon="account-group"
            iconColor={Colors.accent}
            iconBg={Colors.accentFaded}
            label="Hubungan"
            value={emergencyContactState.relationship}
            editable={isEditing}
            onPress={() => {
              isEditing &&
              Alert.prompt('Hubungan', '', (text) => setEmergencyContactState({ ...emergencyContactState, relationship: text }));
            }}
          />
        </Card>

        {/* Medical Info */}
        <SectionHeader
          title="Informasi Medis"
          subtitle="Di-enkripsi end-to-end, hanya terlihat SAR saat SOS"
          icon="medical-bag"
          iconColor={Colors.info}
          iconBg={Colors.infoFaded}
          action={
            <TouchableOpacity
              onPress={() => setShowMedicalModal(true)}
              activeOpacity={0.7}
              style={styles.editLink}
            >
              <Icon name="pencil" size={16} color={Colors.primary} />
              <Text style={styles.editLinkText}>Edit</Text>
            </TouchableOpacity>
          }
        />
        <Card style={styles.card}>
          <InfoRow
            icon="drop"
            iconColor={Colors.danger}
            iconBg={Colors.dangerFaded}
            label="Golongan Darah"
            value={medicalInfoState.bloodType}
            editable
            onPress={() => {
              const buttons = [
                'A+',
                'A-',
                'B+',
                'B-',
                'AB+',
                'AB-',
                'O+',
                'O-',
                'Batal',
              ].map((t) => ({
                text: t,
                onPress: t !== 'Batal' ? () => setMedicalInfoState({ ...medicalInfoState, bloodType: t }) : undefined,
                style: t === 'Batal' ? ('cancel' as const) : ('default' as const),
              }));
              Alert.alert('Golongan Darah', '', buttons);
            }}
          />
          <InfoRow
            icon="alert-circle-outline"
            iconColor={Colors.warning}
            iconBg={Colors.warningFaded}
            label="Alergi"
            value={medicalInfoState.allergies}
            editable
          />
          <InfoRow
            icon="heart-pulse"
            iconColor={Colors.accent}
            iconBg={Colors.accentFaded}
            label="Kondisi Medis"
            value={medicalInfoState.conditions}
            editable
          />
          <InfoRow
            icon="pill"
            iconColor={Colors.info}
            iconBg={Colors.infoFaded}
            label="Obat Rutin"
            value={medicalInfoState.medications}
            editable
          />
        </Card>

        {/* Trip History */}
        <SectionHeader
          title="Riwayat Pendakian"
          subtitle={`${tripHistory.length} gunung telah didaki`}
          icon="clock-outline"
        />
        <Card style={styles.card}>
          {tripHistory.map((trip) => (
            <TripRow
              key={trip.id}
              {...trip}
              onPress={() => navigation.navigate('MountainDetail', { mountainId: trip.id })}
            />
          ))}
        </Card>

        {/* Verification Progress */}
        <SectionHeader
          title="Progres Verifikasi"
          subtitle="Tingkatkan kepercayaan komunitas"
          icon="shield-check"
          iconColor={Colors.primary}
          iconBg={Colors.primaryFaded}
        />
        <Card style={styles.card}>
          {[
            { level: 1, title: 'Verifikasi Dasar', desc: 'Email & Nomor Telepon', icon: 'email-check', color: Colors.success, done: user.verificationLevel >= 1 },
            { level: 2, title: 'Verifikasi Identitas', desc: 'KTP + Selfie (Face Match)', icon: 'card-account-details', color: Colors.warning, done: user.verificationLevel >= 2 },
            { level: 3, title: 'Verifikasi Guide', desc: 'Sertifikat Guide Resmi', icon: 'certificate', color: Colors.primary, done: user.verificationLevel >= 3 },
          ].map((step) => (
            <View key={step.level} style={styles.verifyStep}>
              <View
                style={[
                  styles.verifyDotWrapper,
                  step.done && styles.verifyDotDone,
                  { borderColor: step.color, backgroundColor: step.done ? step.color : 'transparent' },
                ]}
              >
                {step.done && <Icon name="check" size={12} color={Colors.textInverse} style={styles.verifyDotCheck} />}
              </View>
              <View style={styles.verifyStepInfo}>
                <View style={styles.verifyStepHeader}>
                  <Icon name={step.icon} size={18} color={step.color} style={styles.verifyStepIcon} />
                  <Text style={styles.verifyStepTitle}>{step.title}</Text>
                </View>
                <Text style={styles.verifyStepDesc}>{step.desc}</Text>
              </View>
              {!step.done && step.level > 1 && (
                <TouchableOpacity
                  style={[styles.verifyActionBtn, { backgroundColor: step.color }]}
                  onPress={() => navigation.navigate('VerifyIdentity')}
                  activeOpacity={0.8}
                >
                  <Text style={styles.verifyActionBtnText}>Mulai</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </Card>

        {isEditing && (
          <Button title="Simpan Semua Perubahan" onPress={handleSave} style={styles.saveBtnBottom} />
        )}

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </KeyboardAvoidingView>
      <>
        <SkillLevelModal
          visible={showSkillModal}
          onClose={() => setShowSkillModal(false)}
          currentLevel={profileData.skillLevel}
          onSelect={handleSkillSelect}
        />
        <MedicalInfoModal
          visible={showMedicalModal}
          onClose={() => setShowMedicalModal(false)}
          medicalInfo={medicalInfoState}
          onSave={(data) => setMedicalInfoState(data)}
        />
      </>
    </View>
  );
};

// Skill Level Modal
const SkillLevelModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  currentLevel: string;
  onSelect: (level: keyof typeof skillLevelConfig) => void;
}> = ({ visible, onClose, currentLevel, onSelect }) => {
  if (!visible) return null;

  return (
    <TouchableOpacity style={styles.modalOverlay} onPress={onClose} activeOpacity={1}>
      <View style={styles.modalContent}>
        <View style={styles.modalHandle} />
        <Text style={styles.modalTitle}>Pilih Level Keterampilan</Text>
        <Text style={styles.modalSubtitle}>Menentukan rekomendasi gunung & rute yang cocok</Text>
        {Object.entries(skillLevelConfig).map(([key, config]) => (
          <TouchableOpacity
            key={key as keyof typeof skillLevelConfig}
            style={[
              styles.modalLevelRow,
              currentLevel === key && styles.modalLevelActive,
              { borderColor: config.color },
            ]}
            onPress={() => {
              onSelect(key as keyof typeof skillLevelConfig);
              onClose();
            }}
            activeOpacity={0.7}
          >
            <View style={[styles.modalLevelBadge, { backgroundColor: config.bg }]}>
              <Icon name={config.icon} size={20} color={config.color} />
            </View>
            <View style={styles.modalLevelInfo}>
              <Text style={[
                styles.modalLevelTitle,
                currentLevel === key && { color: config.color, fontWeight: '700' },
              ]}>
                {config.label}
              </Text>
              <Text style={styles.modalLevelDesc}>
                {key === 'beginner' ? 'Gunung <2000mdpl, rute populer, cocok pemula' :
                 key === 'intermediate' ? 'Gunung 2000-3000mdpl, butuh stamina & persiapan' :
                 key === 'advanced' ? 'Gunung 3000mdpl+, teknis, cuaca ekstrem' :
                 'Eksplorasi, puncak tak ternama, pengalaman SAR'}
              </Text>
            </View>
            {currentLevel === key && (
              <View style={[styles.modalCheck, { backgroundColor: config.color }]}>
                <Icon name="check" size={16} color={Colors.textInverse} />
              </View>
            )}
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.modalCloseBtn} onPress={onClose} activeOpacity={0.7}>
          <Text style={styles.modalCloseBtnText}>Batal</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

// Medical Info Modal
const MedicalInfoModal: React.FC<{
  visible: boolean;
  onClose: () => void;
  medicalInfo: any;
  onSave: (data: any) => void;
}> = ({ visible, onClose, medicalInfo, onSave }) => {
  if (!visible) return null;
  const [data, setData] = useState(medicalInfo);

  return (
    <TouchableOpacity style={styles.modalOverlay} onPress={onClose} activeOpacity={1}>
      <View style={styles.modalContent}>
        <View style={styles.modalHandle} />
        <Text style={styles.modalTitle}>Informasi Medis</Text>
        <Text style={styles.modalSubtitle}>Di-enkripsi, hanya tim SAR yang bisa lihat saat SOS</Text>
        <View style={styles.modalForm}>
          <Text style={styles.modalFormLabel}>Golongan Darah</Text>
          <View style={styles.bloodTypeGrid}>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((type) => (
              <TouchableOpacity
                key={type}
                style={[
                  styles.bloodTypeBtn,
                  data.bloodType === type && styles.bloodTypeBtnActive,
                  { borderColor: data.bloodType === type ? Colors.danger : Colors.border },
                ]}
                onPress={() => setData({ ...data, bloodType: type })}
                activeOpacity={0.7}
              >
                <Text style={[
                  styles.bloodTypeBtnText,
                  data.bloodType === type && { color: Colors.textInverse },
                ]}>
                  {type}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <Input
            label="Alergi (pisahkan dengan koma)"
            value={data.allergies}
            onChangeText={(v) => setData({ ...data, allergies: v })}
            placeholder="Contoh: Kacang, Penisilin, Debu"
            multiline
            containerStyle={styles.modalInput}
          />
          <Input
            label="Kondisi Medis"
            value={data.conditions}
            onChangeText={(v) => setData({ ...data, conditions: v })}
            placeholder="Contoh: Asma, Hipertensi, Diabetes"
            multiline
            containerStyle={styles.modalInput}
          />
          <Input
            label="Obat Rutin"
            value={data.medications}
            onChangeText={(v) => setData({ ...data, medications: v })}
            placeholder="Contoh: Inhaler, Obat tekanan darah"
            multiline
            containerStyle={styles.modalInput}
          />
        </View>
        <View style={styles.modalActions}>
          <Button variant="outline" title="Batal" onPress={onClose} style={styles.modalCancelBtn} />
          <Button title="Simpan" onPress={() => { onSave(data); onClose(); }} style={styles.modalSaveBtn} />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: Spacing.screenPadding,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.xl,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
    gap: Spacing.md,
  },
  emptyText: {
    ...Typography.h3,
    color: Colors.text,
    fontWeight: '700',
  },
  emptySubText: {
    ...Typography.body2,
    color: Colors.textSecondary,
    textAlign: 'center',
  },

  // Hero
  hero: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.lg,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    ...Shadows.md,
  },
  avatarWrapper: {
    position: 'relative',
    flexShrink: 0,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.primaryLight,
  },
  cameraBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: Colors.surface,
    ...Shadows.sm,
  },
  heroInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  heroName: {
    ...Typography.h3,
    color: Colors.text,
    fontWeight: '800',
  },
  heroEmail: {
    ...Typography.body2,
    color: Colors.textSecondary,
  },
  verifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
    flexWrap: 'wrap',
  },
  upgradeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primaryFaded,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  upgradeBtnText: {
    ...Typography.caption,
    color: Colors.primary,
    fontWeight: '700',
  },
  settingsBtn: {
    padding: Spacing.sm,
    alignSelf: 'flex-start',
  },
  saveBtnHero: {
    marginTop: Spacing.sm,
    alignSelf: 'flex-start',
  },

  // Stats Grid
  statsGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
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
  statCardPressable: {
    // pressed state handled by activeOpacity
  },
  statIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statValue: {
    ...Typography.h4,
    fontWeight: '800',
  },
  statLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  sectionHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  sectionIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTextWrapper: {
    gap: 2,
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.text,
    fontWeight: '700',
  },
  sectionSubtitle: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  editLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  editLinkText: {
    ...Typography.body2,
    color: Colors.primary,
    fontWeight: '600',
  },

  // Skill Card
  skillCard: {
    gap: Spacing.md,
  },
  currentSkill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.muted,
    borderRadius: BorderRadius.lg,
  },
  currentSkillBadge: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currentSkillInfo: {
    flex: 1,
    gap: 2,
  },
  currentSkillLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  currentSkillValue: {
    ...Typography.h4,
    fontWeight: '800',
  },
  skillChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  skillChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  skillChipActive: {
    borderWidth: 2,
  },
  skillChipContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  skillChipText: {
    ...Typography.body2,
    fontWeight: '500',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginLeft: 4,
  },

  // Card
  card: {
    gap: 0,
  },

  // Info Row
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  infoRowPressable: {
    // pressed state handled by activeOpacity
  },
  infoRowEditable: {
    // editable styling
  },
  infoIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  infoContent: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  infoLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  infoValue: {
    ...Typography.body1,
    color: Colors.text,
  },
  chevron: {
    marginLeft: Spacing.sm,
  },

  // Trip Row
  tripRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  tripIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  tripInfo: {
    flex: 1,
    gap: 4,
    minWidth: 0,
  },
  tripName: {
    ...Typography.body1,
    color: Colors.text,
    fontWeight: '600',
  },
  tripMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  tripMetaText: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  tripMetaDot: {
    ...Typography.caption,
    color: Colors.textTertiary,
  },
  statusBadge: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
    flexShrink: 0,
  },
  statusText: {
    ...Typography.caption,
    fontWeight: '700',
  },

  // Verification Steps
  verifyStep: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  verifyDotWrapper: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  verifyDotDone: {
    // done state handled by backgroundColor
  },
  verifyDotCheck: {
    // check icon
  },
  verifyStepInfo: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  verifyStepHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  verifyStepIcon: {
    // icon
  },
  verifyStepTitle: {
    ...Typography.body1,
    color: Colors.text,
    fontWeight: '600',
  },
  verifyStepDesc: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  verifyActionBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    flexShrink: 0,
  },
  verifyActionBtnText: {
    ...Typography.caption,
    color: Colors.textInverse,
    fontWeight: '700',
  },

  // Status Badge
  verifyStatusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
    alignSelf: 'flex-start',
  },
  badgeIcon: {
    marginTop: 1,
  },
  badgeText: {
    ...Typography.caption,
    fontWeight: '700',
  },

  // Save Buttons
  saveBtnBottom: {
    marginTop: Spacing.md,
  },

  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.xl,
    paddingBottom: Spacing.xxxl,
    gap: Spacing.lg,
    maxHeight: '85%',
  },
  modalHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    marginBottom: Spacing.md,
  },
  modalTitle: {
    ...Typography.h3,
    color: Colors.text,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalSubtitle: {
    ...Typography.body2,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  modalLevelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  modalLevelActive: {
    borderWidth: 2,
    backgroundColor: Colors.primaryFaded,
  },
  modalLevelBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  modalLevelInfo: {
    flex: 1,
    gap: 2,
  },
  modalLevelTitle: {
    ...Typography.body1,
    color: Colors.text,
    fontWeight: '600',
  },
  modalLevelDesc: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  modalCheck: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalForm: {
    gap: Spacing.lg,
  },
  modalFormLabel: {
    ...Typography.body2,
    color: Colors.text,
    fontWeight: '600',
  },
  bloodTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  bloodTypeBtn: {
    width: 56,
    height: 40,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bloodTypeBtnActive: {
    backgroundColor: Colors.danger,
    borderColor: Colors.danger,
  },
  bloodTypeBtnText: {
    ...Typography.body2,
    color: Colors.text,
    fontWeight: '600',
  },
  modalInput: {
    marginTop: Spacing.xs,
  },
  modalActions: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.md,
  },
  modalCancelBtn: {
    flex: 1,
  },
  modalSaveBtn: {
    flex: 1,
  },
  modalCloseBtn: {
    backgroundColor: Colors.muted,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  modalCloseBtnText: {
    ...Typography.button,
    color: Colors.text,
    fontWeight: '600',
  },

  bottomSpacer: {
    height: Spacing.xxxl,
  },
});

export default ProfileScreen;