import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppDispatch, useAppSelector } from '../../shared/store';
import { logoutUser } from '../../shared/store/slices/authSlice';
import { ThemePreference, useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';
import {
  Avatar,
  Badge,
  Button,
  Card,
  ScreenHeader,
  SectionHeader,
} from '../../shared/components/ui';
import type { RootStackScreenProps } from '../../navigation/types';

type Props = RootStackScreenProps<'Settings'>;

const THEME_OPTIONS: Array<{
  id: ThemePreference;
  label: string;
  icon: string;
}> = [
  { id: 'light', label: 'Terang', icon: 'white-balance-sunny' },
  { id: 'dark', label: 'Gelap', icon: 'weather-night' },
  { id: 'system', label: 'Sistem', icon: 'theme-light-dark' },
];

const SettingsScreen: React.FC<Props> = ({ navigation }) => {
  const { colors, preference, setPreference } = useTheme();
  const dispatch = useAppDispatch();
  const { user, isLoading } = useAppSelector((s) => s.auth);
  const { isOnline, queue } = useAppSelector((s) => s.offline);

  const handleLogout = useCallback(() => {
    Alert.alert('Keluar dari akun', 'Yakin ingin keluar dari akun ini?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: () => dispatch(logoutUser()),
      },
    ]);
  }, [dispatch]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title="Pengaturan" onBack={() => navigation.goBack()} />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Card
          style={styles.profileCard}
          onPress={() => navigation.navigate('Main', { screen: 'Profile' })}
        >
          <Avatar name={user?.fullName || 'Pendaki'} uri={user?.avatar} size={52} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={[Typography.subtitle1, { color: colors.text }]} numberOfLines={1}>
              {user?.fullName || 'Pendaki'}
            </Text>
            <Text style={[Typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
              {user?.email || 'Buka profil'}
            </Text>
          </View>
          <Icon name="chevron-right" size={20} color={colors.textTertiary} />
        </Card>

        {/* Appearance */}
        <View style={styles.section}>
          <SectionHeader
            title="Tampilan"
            subtitle="Mode terang untuk keterbacaan di luar ruang, gelap untuk malam hari"
          />
          <View
            style={[
              styles.themeGroup,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
            accessibilityRole="radiogroup"
          >
            {THEME_OPTIONS.map((opt) => {
              const active = preference === opt.id;
              return (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.themeBtn,
                    {
                      backgroundColor: active
                        ? colors.primary
                        : 'transparent',
                    },
                  ]}
                  onPress={() => setPreference(opt.id)}
                  activeOpacity={0.78}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                >
                  <Icon
                    name={opt.icon}
                    size={18}
                    color={active ? colors.onPrimary : colors.textSecondary}
                  />
                  <Text
                    style={[
                      Typography.buttonSmall,
                      { color: active ? colors.onPrimary : colors.text },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Account & Safety */}
        <View style={styles.section}>
          <SectionHeader title="Akun & keselamatan" />
          <Card padded={false} style={styles.listCard}>
            <TouchableOpacity
              style={styles.row}
              onPress={() => navigation.navigate('Main', { screen: 'Profile' })}
              activeOpacity={0.75}
            >
              <Icon name="account-outline" size={20} color={colors.primary} />
              <Text style={[Typography.body2, { color: colors.text, flex: 1 }]}>
                Profil & kontak darurat
              </Text>
              <Icon name="chevron-right" size={20} color={colors.textTertiary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.row,
                { borderTopWidth: 1, borderTopColor: colors.borderLight },
              ]}
              onPress={() => navigation.navigate('VerifyIdentity')}
              activeOpacity={0.75}
            >
              <Icon
                name="shield-check-outline"
                size={20}
                color={colors.primary}
              />
              <Text style={[Typography.body2, { color: colors.text, flex: 1 }]}>
                Verifikasi identitas
              </Text>
              <Badge variant="primary">
                Lv. {user?.verificationLevel ?? 0}
              </Badge>
              <Icon name="chevron-right" size={20} color={colors.textTertiary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.row,
                { borderTopWidth: 1, borderTopColor: colors.borderLight },
              ]}
              onPress={() => navigation.navigate('Emergency')}
              activeOpacity={0.75}
            >
              <Icon name="alarm-light-outline" size={20} color={colors.dangerText} />
              <Text style={[Typography.body2, { color: colors.text, flex: 1 }]}>
                Panel siaga & SOS
              </Text>
              <Icon name="chevron-right" size={20} color={colors.textTertiary} />
            </TouchableOpacity>
          </Card>
        </View>

        {/* Offline & Sync */}
        <View style={styles.section}>
          <SectionHeader title="Koneksi & offline" />
          <Card padded={false} style={styles.listCard}>
            <View style={styles.row}>
              <Icon
                name={isOnline ? 'cloud-check-outline' : 'cloud-off-outline'}
                size={20}
                color={isOnline ? colors.success : colors.warningText}
              />
              <Text style={[Typography.body2, { color: colors.text, flex: 1 }]}>
                Status jaringan
              </Text>
              <Badge variant={isOnline ? 'success' : 'warning'}>
                {isOnline ? 'Online' : 'Offline'}
              </Badge>
            </View>
            <View
              style={[
                styles.row,
                { borderTopWidth: 1, borderTopColor: colors.borderLight },
              ]}
            >
              <Icon name="sync" size={20} color={colors.textSecondary} />
              <Text style={[Typography.body2, { color: colors.text, flex: 1 }]}>
                Antrean sinkronisasi
              </Text>
              <Text style={[Typography.monoSm, { color: colors.textSecondary }]}>
                {queue.length} item
              </Text>
            </View>
            {/* TODO: Wire OfflineMapManager tile pack downloader */}
            <View
              style={[
                styles.row,
                { borderTopWidth: 1, borderTopColor: colors.borderLight, opacity: 0.7 },
              ]}
            >
              <Icon name="map-outline" size={20} color={colors.textTertiary} />
              <Text style={[Typography.body2, { color: colors.textSecondary, flex: 1 }]}>
                Unduh peta offline
              </Text>
              <Badge variant="secondary">Segera hadir</Badge>
            </View>
          </Card>
        </View>

        {/* About */}
        <View style={styles.section}>
          <SectionHeader title="Tentang" />
          <Card padded={false} style={styles.listCard}>
            <View style={styles.row}>
              <Icon name="information-outline" size={20} color={colors.textSecondary} />
              <Text style={[Typography.body2, { color: colors.text, flex: 1 }]}>
                Versi aplikasi
              </Text>
              <Text style={[Typography.monoSm, { color: colors.textSecondary }]}>
                1.0.0
              </Text>
            </View>
          </Card>
        </View>

        <Button
          title="Keluar dari akun"
          variant="danger"
          size="lg"
          icon="logout"
          fullWidth
          loading={isLoading}
          onPress={handleLogout}
          style={styles.logoutBtn}
        />
        <Text
          style={[
            Typography.caption,
            { color: colors.textTertiary, textAlign: 'center', marginTop: Spacing.ms },
          ]}
        >
          Jejak · Pendakian Gunung Indonesia
        </Text>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    padding: Spacing.screenPadding,
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
  },
  section: {},
  themeGroup: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: 4,
  },
  themeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.sm,
  },
  listCard: {
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.ms,
    minHeight: 54,
  },
  logoutBtn: {
    marginTop: Spacing.sm,
  },
});

export default SettingsScreen;
