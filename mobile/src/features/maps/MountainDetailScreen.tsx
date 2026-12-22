import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useIsFocused } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, FontStyle, Spacing, Typography } from '../../config/theme';
import {
  Button,
  Card,
  DifficultyMeter,
  EmptyState,
  ScreenHeader,
  TopoPattern,
} from '../../shared/components/ui';
import {
  formatCoords,
  formatElevationMdpl,
  getMountainById,
} from '../../shared/data/mountains';
import type { RootStackScreenProps } from '../../navigation/types';

type Props = RootStackScreenProps<'MountainDetail'>;
type DetailTab = 'routes' | 'basecamps' | 'info';

const TABS: Array<{ id: DetailTab; label: string }> = [
  { id: 'routes', label: 'Rute' },
  { id: 'basecamps', label: 'Basecamp' },
  { id: 'info', label: 'Info & Izin' },
];

const MountainDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { colors } = useTheme();
  const isFocused = useIsFocused();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<DetailTab>('routes');

  const mountain = useMemo(() => {
    if (route.params?.mountain) {
      const m = route.params.mountain;
      const fromCatalog = getMountainById(m.id);
      if (fromCatalog && (!Array.isArray(m.routes) || !Array.isArray(m.basecamps))) {
        return { ...fromCatalog, ...m, routes: fromCatalog.routes, basecamps: fromCatalog.basecamps };
      }
      return m;
    }
    return getMountainById(route.params?.mountainId);
  }, [route.params]);

  if (!mountain) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Detail Gunung" onBack={() => navigation.goBack()} />
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="terrain"
            title="Data gunung tidak ditemukan"
            message="Kembali ke peta atau beranda untuk memilih gunung lain."
            actionLabel="Kembali"
            onAction={() => navigation.goBack()}
          />
        </View>
      </View>
    );
  }

  const routes = Array.isArray(mountain.routes) ? mountain.routes : [];
  const basecamps = Array.isArray(mountain.basecamps) ? mountain.basecamps : [];
  const primaryDuration = routes[0]?.duration ?? '-';

  const handleShare = async () => {
    try {
      await Share.share({
        title: mountain.name,
        message: `${mountain.name} (${mountain.region}, ${formatElevationMdpl(mountain.elevation)}). Tingkat kesulitan ${mountain.difficulty}/10. ${routes.length} jalur tersedia di Jejak.`,
      });
    } catch {
      // User dismissed share sheet.
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {isFocused ? (
        <StatusBar barStyle="light-content" backgroundColor={colors.heroBg} />
      ) : null}

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Topographic Hero Plate */}
        <View
          style={[
            styles.hero,
            {
              backgroundColor: colors.heroBg,
              paddingTop: insets.top + Spacing.sm,
            },
          ]}
        >
          <TopoPattern stroke={colors.heroMuted} opacity={0.18} />

          <View style={styles.heroNav}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={[
                styles.heroIconBtn,
                {
                  backgroundColor: colors.heroSurface,
                  borderColor: colors.heroSurfaceBorder,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
            >
              <Icon name="arrow-left" size={22} color={colors.heroText} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleShare}
              style={[
                styles.heroIconBtn,
                {
                  backgroundColor: colors.heroSurface,
                  borderColor: colors.heroSurfaceBorder,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel="Bagikan info gunung"
            >
              <Icon name="share-variant-outline" size={20} color={colors.heroText} />
            </TouchableOpacity>
          </View>

          <Text
            style={[
              Typography.monoSm,
              { color: colors.heroMuted, marginTop: Spacing.lg },
            ]}
          >
            {mountain.region} · {formatCoords(mountain.lat, mountain.lng)}
          </Text>
          <Text style={[Typography.h1, { color: colors.heroText, marginTop: 4 }]}>
            {mountain.name}
          </Text>

          <View style={styles.heroElevRow}>
            <Text style={[Typography.elevationLg, { color: colors.heroText }]}>
              {mountain.elevation.toLocaleString('id-ID')}
            </Text>
            <Text
              style={[
                Typography.body2,
                { color: colors.heroMuted, marginBottom: 4 },
              ]}
            >
              mdpl
            </Text>
          </View>
          <Text style={[Typography.caption, { color: colors.heroMuted }]}>
            {mountain.manager}
          </Text>
        </View>

        <View style={styles.body}>
          <Card style={styles.overviewCard}>
            <DifficultyMeter level={mountain.difficulty} variant="full" />
            <View
              style={[
                styles.statsRow,
                { borderTopColor: colors.borderLight },
              ]}
            >
              <View style={styles.statCell}>
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                  Jalur resmi
                </Text>
                <Text style={[styles.statVal, { color: colors.text }]}>
                  {routes.length} rute
                </Text>
              </View>
              <View
                style={[styles.statDiv, { backgroundColor: colors.borderLight }]}
              />
              <View style={styles.statCell}>
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                  Basecamp
                </Text>
                <Text style={[styles.statVal, { color: colors.text }]}>
                  {basecamps.length} pos
                </Text>
              </View>
              <View
                style={[styles.statDiv, { backgroundColor: colors.borderLight }]}
              />
              <View style={styles.statCell}>
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                  Estimasi
                </Text>
                <Text style={[styles.statVal, { color: colors.text }]}>
                  {primaryDuration}
                </Text>
              </View>
            </View>
          </Card>

          {/* Segmented Tab Bar */}
          <View
            style={[
              styles.tabBar,
              {
                backgroundColor: colors.muted,
                borderColor: colors.border,
              },
            ]}
            accessibilityRole="tablist"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={[
                    styles.tabBtn,
                    active && {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setActiveTab(tab.id)}
                  activeOpacity={0.78}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                >
                  <Text
                    style={[
                      styles.tabLabel,
                      active ? FontStyle.bold : FontStyle.medium,
                      { color: active ? colors.text : colors.textSecondary },
                    ]}
                    numberOfLines={1}
                  >
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {activeTab === 'routes' ? (
            <View style={styles.tabPanel}>
              {routes.length === 0 ? (
                <EmptyState
                  icon="routes"
                  title="Belum ada detail rute"
                  message="Data pos jalur untuk gunung ini belum tersedia."
                  compact
                />
              ) : (
                routes.map((rt) => (
                  <Card key={rt.id} style={styles.routeCard}>
                    <View style={styles.routeHeader}>
                      <Text style={[Typography.h4, { color: colors.text, flex: 1 }]}>
                        {rt.name}
                      </Text>
                      <View
                        style={[
                          styles.durationTag,
                          { backgroundColor: colors.primaryFaded },
                        ]}
                      >
                        <Icon
                          name="clock-outline"
                          size={13}
                          color={colors.primary}
                        />
                        <Text
                          style={[
                            Typography.caption,
                            { color: colors.primary },
                          ]}
                        >
                          {rt.duration}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.routeMetaRow}>
                      <View style={styles.routeMetaItem}>
                        <Icon
                          name="ruler"
                          size={15}
                          color={colors.textSecondary}
                        />
                        <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                          Jarak {rt.distanceKm > 0 ? `${rt.distanceKm} km` : '-'}
                        </Text>
                      </View>
                      <View style={styles.routeMetaItem}>
                        <Icon
                          name="elevation-rise"
                          size={15}
                          color={colors.textSecondary}
                        />
                        <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                          Elevasi{' '}
                          {rt.elevationGainM > 0
                            ? `+${rt.elevationGainM.toLocaleString('id-ID')} m`
                            : '-'}
                        </Text>
                      </View>
                    </View>

                    {rt.waypoints.length > 0 ? (
                      <View style={styles.waypoints}>
                        {rt.waypoints.map((wp, i) => {
                          const isFirst = i === 0;
                          const isLast = i === rt.waypoints.length - 1;
                          return (
                            <View key={`${wp}-${i}`} style={styles.wpRow}>
                              <View style={styles.wpTrack}>
                                <View
                                  style={[
                                    styles.wpDot,
                                    {
                                      backgroundColor: isLast
                                        ? colors.accent
                                        : isFirst
                                          ? colors.secondary
                                          : colors.primary,
                                    },
                                  ]}
                                />
                                {!isLast ? (
                                  <View
                                    style={[
                                      styles.wpLine,
                                      { backgroundColor: colors.border },
                                    ]}
                                  />
                                ) : null}
                              </View>
                              <Text
                                style={[
                                  Typography.body2,
                                  {
                                    color: colors.text,
                                    paddingBottom: isLast ? 0 : 8,
                                    flex: 1,
                                  },
                                ]}
                              >
                                {wp}
                              </Text>
                            </View>
                          );
                        })}
                      </View>
                    ) : null}

                    {rt.caution ? (
                      <View
                        style={[
                          styles.cautionBox,
                          {
                            backgroundColor: colors.warningFaded,
                            borderColor: colors.warning,
                          },
                        ]}
                      >
                        <Icon
                          name="alert-outline"
                          size={16}
                          color={colors.warningText}
                        />
                        <Text
                          style={[
                            Typography.caption,
                            { color: colors.warningText, flex: 1 },
                          ]}
                        >
                          {rt.caution}
                        </Text>
                      </View>
                    ) : null}
                  </Card>
                ))
              )}
            </View>
          ) : null}

          {activeTab === 'basecamps' ? (
            <View style={styles.tabPanel}>
              {basecamps.length === 0 ? (
                <EmptyState
                  icon="tent"
                  title="Belum ada data basecamp"
                  message="Informasi basecamp untuk gunung ini belum tersedia."
                  compact
                />
              ) : (
                basecamps.map((bc) => (
                  <Card key={bc.id} style={styles.bcCard}>
                    <View style={styles.bcHeader}>
                      <View
                        style={[
                          styles.bcIcon,
                          { backgroundColor: colors.primaryFaded },
                        ]}
                      >
                        <Icon name="tent" size={20} color={colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[Typography.h4, { color: colors.text }]}>
                          {bc.name}
                        </Text>
                        <Text
                          style={[
                            Typography.monoSm,
                            { color: colors.textSecondary, marginTop: 2 },
                          ]}
                        >
                          {formatElevationMdpl(bc.elevation)} ·{' '}
                          {formatCoords(bc.lat, bc.lng)}
                        </Text>
                      </View>
                    </View>
                    {bc.facilities.length > 0 ? (
                      <View style={styles.facWrap}>
                        {bc.facilities.map((fac) => (
                          <View
                            key={fac}
                            style={[
                              styles.facTag,
                              {
                                backgroundColor: colors.muted,
                                borderColor: colors.borderLight,
                              },
                            ]}
                          >
                            <Text style={[Typography.caption, { color: colors.text }]}>
                              {fac}
                            </Text>
                          </View>
                        ))}
                      </View>
                    ) : null}
                  </Card>
                ))
              )}
            </View>
          ) : null}

          {activeTab === 'info' ? (
            <View style={styles.tabPanel}>
              {mountain.summary ? (
                <Card>
                  <Text style={[Typography.label, { color: colors.textSecondary }]}>
                    Ringkasan karakter
                  </Text>
                  <Text
                    style={[
                      Typography.body2,
                      { color: colors.text, marginTop: 6 },
                    ]}
                  >
                    {mountain.summary}
                  </Text>
                </Card>
              ) : null}

              <Card>
                <Text style={[Typography.label, { color: colors.textSecondary }]}>
                  Perizinan & SIMAKSI
                </Text>
                <Text
                  style={[
                    Typography.body2,
                    { color: colors.text, marginTop: 6 },
                  ]}
                >
                  {mountain.permitNote}
                </Text>
              </Card>

              <View
                style={[
                  styles.noticeBox,
                  {
                    backgroundColor: colors.infoFaded,
                    borderColor: colors.info,
                  },
                ]}
              >
                <Icon
                  name="information-outline"
                  size={18}
                  color={colors.infoText}
                />
                <Text
                  style={[
                    Typography.caption,
                    { color: colors.infoText, flex: 1 },
                  ]}
                >
                  Prakiraan cuaca BMKG langsung dan pengajuan SIMAKSI daring belum
                  terhubung di aplikasi ini. Pastikan memeriksa status jalur resmi
                  sebelum berangkat.
                </Text>
              </View>
            </View>
          ) : null}
        </View>
      </ScrollView>

      {/* Bottom Action Bar */}
      <View
        style={[
          styles.footer,
          {
            backgroundColor: colors.surface,
            borderTopColor: colors.border,
            paddingBottom: Math.max(insets.bottom, Spacing.ms),
          },
        ]}
      >
        <Button
          title="Mulai Check-In di sini"
          icon="map-marker-check"
          size="lg"
          fullWidth
          onPress={() =>
            navigation.navigate('CheckInOut', {
              mode: 'checkin',
              mountainId: mountain.id,
              routeName: routes[0]?.name,
            })
          }
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  emptyWrap: {
    flex: 1,
    justifyContent: 'center',
    padding: Spacing.screenPadding,
  },
  scrollContent: {
    paddingBottom: Spacing.xl,
  },
  hero: {
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: Spacing.xl,
    overflow: 'hidden',
  },
  heroNav: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroIconBtn: {
    width: Spacing.minTap,
    height: Spacing.minTap,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroElevRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    marginTop: Spacing.ms,
  },
  body: {
    padding: Spacing.screenPadding,
    gap: Spacing.md,
  },
  overviewCard: {
    gap: Spacing.md,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: Spacing.ms,
    gap: Spacing.sm,
  },
  statCell: { flex: 1 },
  statVal: {
    ...FontStyle.bold,
    fontSize: 14,
    lineHeight: 19,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  statDiv: {
    width: 1,
    height: 26,
  },
  tabBar: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  tabLabel: {
    fontSize: 13,
    lineHeight: 17,
  },
  tabPanel: {
    gap: Spacing.ms,
  },
  routeCard: {
    gap: Spacing.ms,
  },
  routeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  durationTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
  },
  routeMetaRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    flexWrap: 'wrap',
  },
  routeMetaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  waypoints: {
    marginTop: 2,
  },
  wpRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: Spacing.sm,
  },
  wpTrack: {
    width: 16,
    alignItems: 'center',
  },
  wpDot: {
    width: 9,
    height: 9,
    borderRadius: 4.5,
    marginTop: 6,
  },
  wpLine: {
    width: 1.5,
    flex: 1,
    marginTop: 2,
  },
  cautionBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    padding: Spacing.ms,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  bcCard: {
    gap: Spacing.ms,
  },
  bcHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
  },
  bcIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  facWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  facTag: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
  noticeBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  footer: {
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.ms,
    borderTopWidth: 1,
  },
});

export default MountainDetailScreen;
