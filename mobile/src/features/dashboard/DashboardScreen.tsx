import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useAppSelector } from '../../shared/store';
import { selectIsSOSActive } from '../../shared/store/slices/emergencySlice';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, FontStyle, Spacing, Typography } from '../../config/theme';
import {
  Avatar,
  Badge,
  Button,
  Card,
  DifficultyMeter,
  EmptyState,
  Logo,
  SectionHeader,
  TopoPattern,
} from '../../shared/components/ui';
import {
  fetchMountains,
  formatCoords,
  formatElevationMdpl,
  Mountain,
  MOUNTAINS_CATALOG,
} from '../../shared/data/mountains';
import type { MainTabScreenProps } from '../../navigation/types';

type Props = MainTabScreenProps<'Home'>;

const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const user = useAppSelector((s) => s.auth.user);
  const { activeTrip, status: checkInStatus, breadcrumbTrail } = useAppSelector(
    (s) => s.emergency.checkInState,
  );
  const emergencyContactsCount = user?.emergencyContacts?.length ?? 0;
  const isSOSActive = useAppSelector(selectIsSOSActive);

  const [mountains, setMountains] = useState<Mountain[]>(MOUNTAINS_CATALOG);
  const [dataSource, setDataSource] = useState<'api' | 'catalog'>('catalog');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const result = await fetchMountains();
      setMountains(result.mountains);
      setDataSource(result.source);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadData(false);
  }, [loadData]);

  const firstName = user?.fullName?.trim().split(/\s+/)[0] || 'Pendaki';
  const hasActiveTrip = Boolean(activeTrip) && checkInStatus !== 'idle';
  const isOverdue = checkInStatus === 'overdue';
  const featured = mountains[0];
  const directorySlice = mountains.slice(1, 5);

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
        <View style={styles.headerLeft}>
          <Logo variant="auto" size={32} showWordmark={false} />
          <View style={styles.greetingWrap}>
            <Text
              style={[Typography.h4, { color: colors.text }]}
              numberOfLines={1}
            >
              Hai, {firstName}!
            </Text>
            <Text
              style={[Typography.caption, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {hasActiveTrip
                ? `Sedang tercatat di ${activeTrip?.mountainName}`
                : 'Belum ada pendakian aktif'}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('Profile')}
          style={styles.avatarBtn}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel="Buka profil"
        >
          <Avatar
            name={user?.fullName || 'Pendaki'}
            uri={user?.avatar}
            size={40}
          />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadData(true)}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Focal Point: Topographic Expedition Plate */}
        <View style={[styles.heroPlate, { backgroundColor: colors.heroBg }]}>
          <TopoPattern stroke={colors.heroMuted} opacity={0.18} />

          <View style={styles.heroTopRow}>
            <Text style={[Typography.monoSm, { color: colors.heroMuted }]}>
              {hasActiveTrip ? 'LOG PENDAKIAN' : 'JEJAK · IDN'}
            </Text>
            {hasActiveTrip ? (
              <View
                style={[
                  styles.statusChip,
                  {
                    backgroundColor: isOverdue
                      ? colors.sos
                      : colors.heroSurface,
                    borderColor: isOverdue
                      ? colors.sos
                      : colors.heroSurfaceBorder,
                  },
                ]}
              >
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor: isOverdue ? '#FFFFFF' : '#5EC29D',
                    },
                  ]}
                />
                <Text style={[styles.statusChipText, { color: colors.heroText }]}>
                  {isOverdue ? 'Terlambat' : 'Aktif'}
                </Text>
              </View>
            ) : (
              <View
                style={[
                  styles.statusChip,
                  {
                    backgroundColor: colors.heroSurface,
                    borderColor: colors.heroSurfaceBorder,
                  },
                ]}
              >
                <Text style={[styles.statusChipText, { color: colors.heroMuted }]}>
                  Siaga
                </Text>
              </View>
            )}
          </View>

          {hasActiveTrip && activeTrip ? (
            <>
              <Text
                style={[
                  Typography.h2,
                  { color: colors.heroText, marginTop: Spacing.ms },
                ]}
              >
                {activeTrip.mountainName}
              </Text>
              <Text
                style={[
                  Typography.body2,
                  { color: colors.heroMuted, marginTop: 2 },
                ]}
              >
                {activeTrip.route || 'Jalur utama'}
              </Text>

              <View
                style={[
                  styles.heroMetaBar,
                  { borderTopColor: colors.heroSurfaceBorder },
                ]}
              >
                <View style={styles.heroMetaItem}>
                  <Text style={[Typography.caption, { color: colors.heroMuted }]}>
                    Estimasi kembali
                  </Text>
                  <Text style={[styles.heroMetaValue, { color: colors.heroText }]}>
                    {activeTrip.estimatedReturnTime || '-'}
                  </Text>
                </View>
                <View
                  style={[
                    styles.heroMetaDivider,
                    { backgroundColor: colors.heroSurfaceBorder },
                  ]}
                />
                <View style={styles.heroMetaItem}>
                  <Text style={[Typography.caption, { color: colors.heroMuted }]}>
                    Titik GPS tercatat
                  </Text>
                  <Text style={[styles.heroMetaValue, { color: colors.heroText }]}>
                    {breadcrumbTrail.length} titik
                  </Text>
                </View>
              </View>

              <View style={styles.heroActions}>
                <Button
                  title="Check-Out / Detail"
                  variant="hero"
                  icon="map-marker-check-outline"
                  onPress={() =>
                    navigation.navigate('CheckInOut', { mode: 'active' })
                  }
                  style={styles.heroBtnPrimary}
                />
                <Button
                  title="Darurat"
                  variant="heroOutline"
                  icon="alarm-light-outline"
                  onPress={() => navigation.navigate('Emergency')}
                />
              </View>
            </>
          ) : (
            <>
              <Text
                style={[
                  Typography.h2,
                  { color: colors.heroText, marginTop: Spacing.ms },
                ]}
              >
                Catat rencana sebelum naik
              </Text>
              <Text
                style={[
                  Typography.body2,
                  {
                    color: colors.heroMuted,
                    marginTop: 6,
                    maxWidth: 310,
                  },
                ]}
              >
                Aktifkan check-in dengan estimasi waktu turun agar kontak darurat
                Anda dapat dihubungi bila terlambat.
              </Text>

              <View style={styles.heroActions}>
                <Button
                  title="Mulai Check-In"
                  variant="hero"
                  icon="map-marker-check"
                  onPress={() =>
                    navigation.navigate('CheckInOut', { mode: 'checkin' })
                  }
                  style={styles.heroBtnPrimary}
                />
                <Button
                  title="Buka Peta"
                  variant="heroOutline"
                  icon="map-outline"
                  onPress={() => navigation.navigate('Maps')}
                />
              </View>
            </>
          )}
        </View>

        {/* Asymmetric Safety & Utility Strip */}
        <View style={styles.safetyBlock}>
          <TouchableOpacity
            style={[
              styles.sosBanner,
              {
                backgroundColor: isSOSActive ? colors.sos : colors.dangerFaded,
                borderColor: colors.sos,
              },
            ]}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Emergency')}
            accessibilityRole="button"
            accessibilityLabel={
              isSOSActive
                ? 'SOS sedang aktif, buka panel darurat'
                : 'Buka panel siaga dan SOS darurat'
            }
          >
            <View
              style={[
                styles.sosIconBox,
                {
                  backgroundColor: isSOSActive
                    ? 'rgba(255,255,255,0.18)'
                    : colors.sos,
                },
              ]}
            >
              <Icon name="alarm-light" size={22} color="#FFFFFF" />
            </View>
            <View style={styles.sosBannerText}>
              <Text
                style={[
                  Typography.subtitle1,
                  { color: isSOSActive ? '#FFFFFF' : colors.dangerText },
                ]}
              >
                {isSOSActive ? 'SOS sedang aktif' : 'Panel siaga & SOS'}
              </Text>
              <Text
                style={[
                  Typography.caption,
                  { color: isSOSActive ? '#FFFFFF' : colors.dangerText, marginTop: 1 },
                ]}
              >
                {isSOSActive
                  ? 'Ketuk untuk lihat status atau akhiri sinyal darurat'
                  : 'Kirim koordinat darurat atau hubungi Basarnas 115'}
              </Text>
            </View>
            <Icon
              name="chevron-right"
              size={22}
              color={isSOSActive ? '#FFFFFF' : colors.dangerText}
            />
          </TouchableOpacity>

          <View style={styles.utilityRow}>
            <Card
              style={styles.utilityCard}
              onPress={() =>
                navigation.navigate('CheckInOut', {
                  mode: hasActiveTrip ? 'active' : 'checkin',
                })
              }
              accessibilityLabel="Check-In dan Check-Out pendakian"
            >
              <View
                style={[
                  styles.utilityIcon,
                  { backgroundColor: colors.secondaryFaded },
                ]}
              >
                <Icon
                  name="flag-outline"
                  size={19}
                  color={colors.secondary}
                />
              </View>
              <Text style={[Typography.subtitle2, { color: colors.text }]}>
                Check-In / Out
              </Text>
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                {hasActiveTrip ? '1 perjalanan aktif' : 'Catat keberangkatan'}
              </Text>
            </Card>

            <Card
              style={styles.utilityCard}
              onPress={() => navigation.navigate('Profile')}
              accessibilityLabel="Kelola kontak darurat di profil"
            >
              <View
                style={[
                  styles.utilityIcon,
                  {
                    backgroundColor:
                      emergencyContactsCount === 0
                        ? colors.accentFaded
                        : colors.primaryFaded,
                  },
                ]}
              >
                <Icon
                  name="phone-alert"
                  size={19}
                  color={
                    emergencyContactsCount === 0
                      ? colors.accentText
                      : colors.primary
                  }
                />
              </View>
              <Text style={[Typography.subtitle2, { color: colors.text }]}>
                Kontak darurat
              </Text>
              <Text
                style={[
                  Typography.caption,
                  {
                    color:
                      emergencyContactsCount === 0
                        ? colors.accentText
                        : colors.textSecondary,
                  },
                ]}
              >
                {emergencyContactsCount === 0
                  ? 'Belum diisi'
                  : `${emergencyContactsCount} kontak tersimpan`}
              </Text>
            </Card>
          </View>
        </View>

        {/* Mountain Directory: Featured + Compact Index */}
        <View style={styles.section}>
          <SectionHeader
            title="Direktori gunung"
            subtitle={
              dataSource === 'api'
                ? `${mountains.length} gunung dari server`
                : 'Katalog referensi lokal (offline)'
            }
            actionLabel="Lihat peta"
            onAction={() => navigation.navigate('Maps')}
          />

          {loading && mountains.length === 0 ? (
            <Card style={styles.loadingCard}>
              <ActivityIndicator size="small" color={colors.primary} />
              <Text
                style={[
                  Typography.body2,
                  { color: colors.textSecondary, marginLeft: Spacing.sm },
                ]}
              >
                Memuat daftar gunung...
              </Text>
            </Card>
          ) : featured ? (
            <>
              <Card
                padded={false}
                style={styles.featuredCard}
                onPress={() =>
                  navigation.navigate('MountainDetail', { mountain: featured })
                }
                accessibilityLabel={`Lihat detail ${featured.name}`}
              >
                <View
                  style={[
                    styles.featuredBanner,
                    { backgroundColor: colors.primaryFaded },
                  ]}
                >
                  <TopoPattern
                    stroke={colors.primary}
                    opacity={0.18}
                    variant="compact"
                  />
                  <View style={styles.featuredBannerTop}>
                    <DifficultyMeter level={featured.difficulty} variant="badge" />
                    <Text style={[Typography.monoSm, { color: colors.textSecondary }]}>
                      {formatCoords(featured.lat, featured.lng)}
                    </Text>
                  </View>
                  <View style={styles.featuredElevRow}>
                    <Text style={[Typography.elevationLg, { color: colors.primary }]}>
                      {featured.elevation.toLocaleString('id-ID')}
                    </Text>
                    <Text
                      style={[
                        Typography.caption,
                        { color: colors.primary, marginBottom: 4 },
                      ]}
                    >
                      mdpl
                    </Text>
                  </View>
                </View>

                <View style={styles.featuredBody}>
                  <View style={styles.featuredTitleRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[Typography.h3, { color: colors.text }]}>
                        {featured.name}
                      </Text>
                      <Text
                        style={[
                          Typography.caption,
                          { color: colors.textSecondary, marginTop: 2 },
                        ]}
                      >
                        {featured.region} · {featured.routes.length} rute ·{' '}
                        {featured.basecamps.length} basecamp
                      </Text>
                    </View>
                    <Icon
                      name="chevron-right"
                      size={22}
                      color={colors.textSecondary}
                    />
                  </View>
                  {featured.summary ? (
                    <Text
                      style={[
                        Typography.body2,
                        { color: colors.textSecondary, marginTop: Spacing.sm },
                      ]}
                      numberOfLines={2}
                    >
                      {featured.summary}
                    </Text>
                  ) : null}
                </View>
              </Card>

              <Card padded={false} style={styles.indexList}>
                {directorySlice.map((m, idx) => (
                  <TouchableOpacity
                    key={m.id}
                    style={[
                      styles.indexRow,
                      idx > 0 && {
                        borderTopWidth: 1,
                        borderTopColor: colors.borderLight,
                      },
                    ]}
                    activeOpacity={0.75}
                    onPress={() =>
                      navigation.navigate('MountainDetail', { mountain: m })
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`${m.name}, ${formatElevationMdpl(m.elevation)}`}
                  >
                    <View style={styles.indexInfo}>
                      <Text
                        style={[Typography.subtitle1, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {m.name}
                      </Text>
                      <Text
                        style={[
                          Typography.caption,
                          { color: colors.textSecondary, marginTop: 2 },
                        ]}
                        numberOfLines={1}
                      >
                        {m.region} · {m.basecamps.length} basecamp
                      </Text>
                    </View>
                    <View style={styles.indexRight}>
                      <Text style={[styles.indexElev, { color: colors.text }]}>
                        {m.elevation.toLocaleString('id-ID')}
                      </Text>
                      <Text style={[Typography.monoSm, { color: colors.textTertiary }]}>
                        mdpl · {m.difficulty}/10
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
            </>
          ) : (
            <EmptyState
              icon="terrain"
              title="Daftar gunung kosong"
              message="Belum ada data gunung yang tersedia untuk ditampilkan."
              actionLabel="Muat ulang"
              onAction={() => loadData(false)}
            />
          )}
        </View>

        {/* Quick link to Community & Marketplace */}
        <View style={styles.section}>
          <SectionHeader title="Ruang pendaki" />
          <View style={styles.utilityRow}>
            <Card
              style={styles.spaceCard}
              onPress={() => navigation.navigate('Community')}
            >
              <View style={styles.spaceTop}>
                <Icon name="forum-outline" size={20} color={colors.primary} />
                <Badge variant="primary">Forum</Badge>
              </View>
              <Text style={[Typography.subtitle2, { color: colors.text }]}>
                Komunitas
              </Text>
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                Diskusi jalur dan catatan perjalanan
              </Text>
            </Card>

            <Card
              style={styles.spaceCard}
              onPress={() => navigation.navigate('Marketplace')}
            >
              <View style={styles.spaceTop}>
                <Icon name="storefront-outline" size={20} color={colors.primary} />
                <Badge variant="secondary">Gear</Badge>
              </View>
              <Text style={[Typography.subtitle2, { color: colors.text }]}>
                Jual Beli
              </Text>
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                Perlengkapan outdoor baru dan bekas
              </Text>
            </Card>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: Spacing.ms,
    borderBottomWidth: 1,
    gap: Spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    flex: 1,
    minWidth: 0,
  },
  greetingWrap: {
    flex: 1,
    minWidth: 0,
  },
  avatarBtn: {
    width: Spacing.minTap,
    height: Spacing.minTap,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  heroPlate: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.lg,
    overflow: 'hidden',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusChipText: {
    ...FontStyle.semiBold,
    fontSize: 11,
    lineHeight: 14,
  },
  heroMetaBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    marginTop: Spacing.md,
    paddingTop: Spacing.ms,
    gap: Spacing.md,
  },
  heroMetaItem: {
    flex: 1,
  },
  heroMetaDivider: {
    width: 1,
    height: 28,
  },
  heroMetaValue: {
    ...FontStyle.bold,
    fontSize: 15,
    lineHeight: 20,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  heroActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.lg,
    flexWrap: 'wrap',
  },
  heroBtnPrimary: {
    flex: 1,
    minWidth: 150,
  },
  safetyBlock: {
    marginTop: Spacing.md,
    gap: Spacing.ms,
  },
  sosBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.ms,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    gap: Spacing.ms,
    minHeight: 68,
  },
  sosIconBox: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  sosBannerText: {
    flex: 1,
    minWidth: 0,
  },
  utilityRow: {
    flexDirection: 'row',
    gap: Spacing.ms,
  },
  utilityCard: {
    flex: 1,
    gap: 4,
    padding: Spacing.ms,
  },
  utilityIcon: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  section: {
    marginTop: Spacing.sectionGap,
  },
  loadingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.lg,
  },
  featuredCard: {
    overflow: 'hidden',
  },
  featuredBanner: {
    padding: Spacing.md,
    minHeight: 102,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  featuredBannerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  featuredElevRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 5,
    marginTop: Spacing.ms,
  },
  featuredBody: {
    padding: Spacing.md,
  },
  featuredTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  indexList: {
    marginTop: Spacing.ms,
    overflow: 'hidden',
  },
  indexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.ms,
    minHeight: 62,
    gap: Spacing.sm,
  },
  indexInfo: {
    flex: 1,
    minWidth: 0,
  },
  indexRight: {
    alignItems: 'flex-end',
  },
  indexElev: {
    ...FontStyle.displayNum,
    fontSize: 20,
    lineHeight: 22,
    fontVariant: ['tabular-nums'],
  },
  spaceCard: {
    flex: 1,
    padding: Spacing.ms,
    gap: 4,
  },
  spaceTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
});

export default DashboardScreen;
