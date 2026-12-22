import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Share,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MapViewComponent from '../../shared/components/MapView';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';
import {
  Badge,
  Card,
  EmptyState,
  ScreenHeader,
  SectionHeader,
  StatCard,
  TopoPattern,
} from '../../shared/components/ui';
import { formatElevationMdpl, MOUNTAINS_CATALOG } from '../../shared/data/mountains';
import type { RootStackScreenProps } from '../../navigation/types';

type Props = RootStackScreenProps<'TripDetail'>;

const STATUS_META = {
  completed: { label: 'Selesai', variant: 'success' as const, icon: 'check-circle-outline' },
  active: { label: 'Aktif', variant: 'info' as const, icon: 'timer-outline' },
  overdue: { label: 'Terlambat', variant: 'destructive' as const, icon: 'alert-circle-outline' },
  planned: { label: 'Terjadwal', variant: 'secondary' as const, icon: 'calendar-blank-outline' },
};

const TripDetailScreen: React.FC<Props> = ({ navigation, route }) => {
  const { colors } = useTheme();
  const trip = route.params?.trip;

  const matchedMountain = useMemo(() => {
    if (!trip?.mountainName) return undefined;
    const target = trip.mountainName.toLowerCase();
    return MOUNTAINS_CATALOG.find(
      (m) =>
        m.name.toLowerCase() === target ||
        target.includes(m.name.toLowerCase()),
    );
  }, [trip?.mountainName]);

  const matchedRoute = useMemo(() => {
    if (!matchedMountain || !trip?.route) return matchedMountain?.routes[0];
    const r = trip.route.toLowerCase();
    return (
      matchedMountain.routes.find((rt) => rt.name.toLowerCase().includes(r)) ??
      matchedMountain.routes[0]
    );
  }, [matchedMountain, trip?.route]);

  if (!trip) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ScreenHeader title="Detail Pendakian" onBack={() => navigation.goBack()} />
        <View style={styles.emptyWrap}>
          <EmptyState
            icon="flag-checkered"
            title="Data pendakian tidak tersedia"
            message="Pilih riwayat perjalanan dari halaman profil untuk melihat ringkasannya."
            actionLabel="Kembali"
            onAction={() => navigation.goBack()}
          />
        </View>
      </View>
    );
  }

  const statusInfo = STATUS_META[trip.status ?? 'completed'];
  const lat = trip.lat ?? matchedMountain?.lat;
  const lng = trip.lng ?? matchedMountain?.lng;
  const hasCoords = typeof lat === 'number' && typeof lng === 'number';
  const elevation = trip.elevation ?? matchedMountain?.elevation;

  const handleShare = async () => {
    try {
      await Share.share({
        title: `Catatan ${trip.mountainName}`,
        message: `Pendakian ${trip.mountainName}${trip.route ? ` (${trip.route})` : ''}${trip.date ? ` pada ${trip.date}` : ''} dicatat di Jejak.`,
      });
    } catch {
      // Dismissed.
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title="Detail Pendakian"
        onBack={() => navigation.goBack()}
        right={
          <TouchableOpacity
            onPress={handleShare}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel="Bagikan ringkasan pendakian"
          >
            <Icon name="share-variant-outline" size={21} color={colors.text} />
          </TouchableOpacity>
        }
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {hasCoords ? (
          <View style={[styles.mapWrap, { borderColor: colors.border }]}>
            <MapViewComponent
              centerCoordinate={{ latitude: lat, longitude: lng }}
              zoomLevel={11}
              style={StyleSheet.absoluteFill}
              markers={[
                {
                  id: 'trip-peak',
                  coordinate: { latitude: lat, longitude: lng },
                  title: trip.mountainName,
                  type: 'mountain',
                  difficulty: matchedMountain?.difficulty ?? 5,
                },
              ]}
              showUserLocation={false}
            />
          </View>
        ) : (
          <View style={[styles.bannerFallback, { backgroundColor: colors.heroBg }]}>
            <TopoPattern stroke={colors.heroMuted} opacity={0.18} variant="compact" />
            <Icon name="terrain" size={32} color={colors.heroMuted} />
          </View>
        )}

        <View style={styles.titleBlock}>
          <Badge variant={statusInfo.variant} icon={statusInfo.icon}>
            {statusInfo.label}
          </Badge>
          <Text style={[Typography.h2, { color: colors.text, marginTop: Spacing.sm }]}>
            {trip.mountainName}
          </Text>
          <Text style={[Typography.body2, { color: colors.textSecondary, marginTop: 2 }]}>
            {[trip.route, trip.date].filter(Boolean).join(' · ') || 'Tanggal belum tercatat'}
          </Text>
        </View>

        <View style={styles.metricsGrid}>
          <StatCard
            label="Durasi"
            value={trip.duration || '-'}
            icon="timer-outline"
            style={styles.metricCell}
          />
          <StatCard
            label="Jarak"
            value={
              trip.distance ||
              (matchedRoute?.distanceKm ? `${matchedRoute.distanceKm} km` : '-')
            }
            icon="ruler"
            style={styles.metricCell}
          />
          <StatCard
            label="Ketinggian"
            value={elevation ? formatElevationMdpl(elevation) : '-'}
            icon="terrain"
            style={styles.metricCell}
          />
          <StatCard
            label="Elevasi naik"
            value={
              trip.elevationGain ||
              (matchedRoute?.elevationGainM
                ? `+${matchedRoute.elevationGainM.toLocaleString('id-ID')} m`
                : '-')
            }
            icon="elevation-rise"
            style={styles.metricCell}
          />
        </View>

        {matchedRoute && matchedRoute.waypoints.length > 0 ? (
          <View style={styles.section}>
            <SectionHeader
              title="Pos referensi jalur"
              subtitle={matchedRoute.name}
            />
            <Card>
              {matchedRoute.waypoints.map((wp, idx) => {
                const isLast = idx === matchedRoute.waypoints.length - 1;
                return (
                  <View key={`${wp}-${idx}`} style={styles.wpRow}>
                    <View style={styles.wpTrack}>
                      <View
                        style={[
                          styles.wpDot,
                          {
                            backgroundColor: isLast
                              ? colors.accent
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
                        { color: colors.text, paddingBottom: isLast ? 0 : 12, flex: 1 },
                      ]}
                    >
                      {wp}
                    </Text>
                  </View>
                );
              })}
            </Card>
          </View>
        ) : null}
      </ScrollView>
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
  iconBtn: {
    width: Spacing.minTap,
    height: Spacing.minTap,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Spacing.screenPadding,
    paddingBottom: Spacing.xxl,
    gap: Spacing.lg,
  },
  mapWrap: {
    height: 196,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  bannerFallback: {
    height: 120,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  titleBlock: {},
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.ms,
  },
  metricCell: {
    width: '48%',
    flexGrow: 1,
  },
  section: {},
  wpRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: Spacing.ms,
  },
  wpTrack: {
    width: 16,
    alignItems: 'center',
  },
  wpDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginTop: 5,
  },
  wpLine: {
    width: 1.5,
    flex: 1,
    marginTop: 2,
  },
});

export default TripDetailScreen;
