import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Share,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MapViewComponent from '../../shared/components/MapView';
import { useAppDispatch, useAppSelector } from '../../shared/store';
import {
  clearCheckInState,
  setActiveTrip,
} from '../../shared/store/slices/emergencySlice';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';
import {
  Badge,
  BottomSheetModal,
  Button,
  Card,
  Chip,
  Input,
  ScreenHeader,
  SearchBar,
  SectionHeader,
  StatCard,
} from '../../shared/components/ui';
import {
  formatElevationMdpl,
  getMountainById,
  MOUNTAINS_CATALOG,
} from '../../shared/data/mountains';
import { formatDateTime } from '../../shared/utils/formatters';
import type { RootStackScreenProps } from '../../navigation/types';

type Props = RootStackScreenProps<'CheckInOut'>;

const ETA_PRESETS = ['Hari ini 17:00', 'Besok 10:00', 'Besok 16:00', '2 hari lagi 14:00'];

const CheckInOutScreen: React.FC<Props> = ({ navigation, route }) => {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const { activeTrip, status: checkInStatus, breadcrumbTrail } = useAppSelector(
    (s) => s.emergency.checkInState,
  );

  const hasActive = Boolean(activeTrip) && checkInStatus !== 'idle';
  const initialMode =
    route.params?.mode === 'checkout' && hasActive
      ? 'checkout'
      : hasActive
        ? 'active'
        : 'checkin';

  const [mode, setMode] = useState<'checkin' | 'active' | 'checkout'>(initialMode);
  const [selectedMountainId, setSelectedMountainId] = useState<string>(
    route.params?.mountainId ?? MOUNTAINS_CATALOG[0].id,
  );
  const selectedMountain = useMemo(
    () => getMountainById(selectedMountainId) ?? MOUNTAINS_CATALOG[0],
    [selectedMountainId],
  );
  const [selectedRoute, setSelectedRoute] = useState<string>(
    route.params?.routeName ?? selectedMountain.routes[0]?.name ?? 'Jalur utama',
  );
  const [estimatedReturn, setEstimatedReturn] = useState<string>('Hari ini 17:00');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');

  const filteredMountains = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    if (!q) return MOUNTAINS_CATALOG;
    return MOUNTAINS_CATALOG.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.region.toLowerCase().includes(q),
    );
  }, [pickerQuery]);

  const handleSelectMountain = (id: string) => {
    setSelectedMountainId(id);
    const m = getMountainById(id);
    if (m?.routes[0]) {
      setSelectedRoute(m.routes[0].name);
    }
    setPickerOpen(false);
    setPickerQuery('');
  };

  const handleStartCheckIn = () => {
    if (!estimatedReturn.trim()) {
      Alert.alert('Estimasi kosong', 'Isi estimasi waktu kembali terlebih dahulu.');
      return;
    }
    Alert.alert(
      'Mulai pendakian',
      `Catat check-in untuk ${selectedMountain.name} (${selectedRoute}) dengan estimasi kembali ${estimatedReturn.trim()}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Mulai',
          onPress: () => {
            dispatch(
              setActiveTrip({
                id: `trip-${Date.now()}`,
                mountainId: selectedMountain.id,
                mountainName: selectedMountain.name,
                route: selectedRoute,
                startTime: new Date().toISOString(),
                estimatedReturnTime: estimatedReturn.trim(),
                checkInTime: new Date().toISOString(),
                status: 'active',
                isShared: false,
              }),
            );
            setMode('active');
          },
        },
      ],
    );
  };

  const handleShareSummary = async () => {
    if (!activeTrip) return;
    try {
      await Share.share({
        title: `Check-out ${activeTrip.mountainName}`,
        message: `Saya telah menyelesaikan pendakian ${activeTrip.mountainName} (${activeTrip.route}) dengan selamat. Dicatat di Jejak.`,
      });
    } catch {
      // Dismissed.
    }
  };

  const handleConfirmCheckOut = () => {
    Alert.alert(
      'Konfirmasi check-out',
      'Pastikan Anda dan rombongan sudah kembali di titik aman.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Selesai',
          onPress: () => {
            dispatch(clearCheckInState());
            Alert.alert('Check-out tercatat', 'Status pendakian Anda kini selesai.');
            navigation.goBack();
          },
        },
      ],
    );
  };

  const activeMountainRef = useMemo(
    () => (activeTrip ? getMountainById(activeTrip.mountainId) : undefined),
    [activeTrip],
  );

  const headerTitle =
    mode === 'checkin'
      ? 'Check-In Pendakian'
      : mode === 'active'
        ? 'Pendakian Aktif'
        : 'Check-Out';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader title={headerTitle} onBack={() => navigation.goBack()} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {mode === 'checkin' ? (
            <>
              <Text style={[Typography.body2, { color: colors.textSecondary }]}>
                Catat gunung tujuan, jalur, dan estimasi waktu kembali sebelum
                memulai perjalanan.
              </Text>

              <View>
                <SectionHeader title="Gunung tujuan" />
                <Card
                  style={styles.pickerTrigger}
                  onPress={() => setPickerOpen(true)}
                  accessibilityLabel="Pilih gunung tujuan"
                >
                  <View
                    style={[
                      styles.pickerIcon,
                      { backgroundColor: colors.primaryFaded },
                    ]}
                  >
                    <Icon name="terrain" size={20} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[Typography.subtitle1, { color: colors.text }]}>
                      {selectedMountain.name}
                    </Text>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      {selectedMountain.region} ·{' '}
                      {formatElevationMdpl(selectedMountain.elevation)}
                    </Text>
                  </View>
                  <Icon
                    name="chevron-down"
                    size={22}
                    color={colors.textSecondary}
                  />
                </Card>
              </View>

              {selectedMountain.routes.length > 0 ? (
                <View>
                  <SectionHeader title="Jalur pendakian" />
                  <View style={styles.chipWrap}>
                    {selectedMountain.routes.map((rt) => (
                      <Chip
                        key={rt.id}
                        label={rt.name}
                        active={selectedRoute === rt.name}
                        onPress={() => setSelectedRoute(rt.name)}
                      />
                    ))}
                  </View>
                </View>
              ) : null}

              <View>
                <SectionHeader title="Lokasi titik awal" />
                <View style={[styles.mapWrap, { borderColor: colors.border }]}>
                  <MapViewComponent
                    centerCoordinate={{
                      latitude: selectedMountain.lat,
                      longitude: selectedMountain.lng,
                    }}
                    zoomLevel={11}
                    style={StyleSheet.absoluteFill}
                    markers={[
                      {
                        id: selectedMountain.id,
                        coordinate: {
                          latitude: selectedMountain.lat,
                          longitude: selectedMountain.lng,
                        },
                        title: selectedMountain.name,
                        type: 'mountain',
                        difficulty: selectedMountain.difficulty,
                      },
                    ]}
                    showUserLocation
                  />
                </View>
              </View>

              <View style={styles.etaSection}>
                <Input
                  label="Estimasi waktu kembali"
                  icon="clock-outline"
                  value={estimatedReturn}
                  onChangeText={setEstimatedReturn}
                  placeholder="Contoh: Hari ini 17:00"
                />
                <View style={styles.chipWrap}>
                  {ETA_PRESETS.map((preset) => (
                    <Chip
                      key={preset}
                      label={preset}
                      active={estimatedReturn === preset}
                      onPress={() => setEstimatedReturn(preset)}
                    />
                  ))}
                </View>
              </View>

              <View
                style={[
                  styles.infoBanner,
                  { backgroundColor: colors.infoFaded, borderColor: colors.info },
                ]}
              >
                <Icon
                  name="information-outline"
                  size={18}
                  color={colors.infoText}
                />
                <Text style={[Typography.caption, { color: colors.infoText, flex: 1 }]}>
                  Jika tidak melakukan check-out hingga 30 menit melewati estimasi,
                  sistem menandai perjalanan sebagai terlambat untuk ditindaklanjuti
                  kontak darurat.
                </Text>
              </View>

              <Button
                title="Mulai pendakian"
                icon="play"
                size="lg"
                fullWidth
                onPress={handleStartCheckIn}
              />
            </>
          ) : null}

          {mode === 'active' && activeTrip ? (
            <>
              <Card style={styles.activeHeaderCard}>
                <Badge
                  variant={
                    checkInStatus === 'overdue' ? 'destructive' : 'success'
                  }
                  icon={
                    checkInStatus === 'overdue'
                      ? 'alert-circle-outline'
                      : 'check-circle-outline'
                  }
                >
                  {checkInStatus === 'overdue'
                    ? 'Melewati estimasi'
                    : 'Sedang mendaki'}
                </Badge>
                <Text
                  style={[
                    Typography.h2,
                    { color: colors.text, marginTop: Spacing.sm },
                  ]}
                >
                  {activeTrip.mountainName}
                </Text>
                <Text style={[Typography.body2, { color: colors.textSecondary, marginTop: 2 }]}>
                  {activeTrip.route}
                </Text>
                {activeTrip.checkInTime ? (
                  <Text
                    style={[
                      Typography.monoSm,
                      { color: colors.textTertiary, marginTop: Spacing.sm },
                    ]}
                  >
                    Check-in: {formatDateTime(activeTrip.checkInTime)}
                  </Text>
                ) : null}
              </Card>

              <View style={[styles.mapWrapLarge, { borderColor: colors.border }]}>
                <MapViewComponent
                  centerCoordinate={{
                    latitude: activeMountainRef?.lat ?? -6.789,
                    longitude: activeMountainRef?.lng ?? 106.983,
                  }}
                  zoomLevel={12}
                  style={StyleSheet.absoluteFill}
                  showUserLocation
                  showBreadcrumb
                  breadcrumbTrail={breadcrumbTrail}
                />
              </View>

              <View style={styles.statsGrid}>
                <StatCard
                  label="Estimasi kembali"
                  value={activeTrip.estimatedReturnTime || '-'}
                  icon="clock-outline"
                  style={styles.statCell}
                />
                <StatCard
                  label="Titik GPS"
                  value={`${breadcrumbTrail.length} titik`}
                  icon="crosshairs-gps"
                  style={styles.statCell}
                />
                <StatCard
                  label="Ketinggian puncak"
                  value={
                    activeMountainRef
                      ? formatElevationMdpl(activeMountainRef.elevation)
                      : '-'
                  }
                  icon="terrain"
                  style={styles.statCell}
                />
                <StatCard
                  label="Status"
                  value={checkInStatus === 'overdue' ? 'Terlambat' : 'Aktif'}
                  icon="shield-check-outline"
                  color={
                    checkInStatus === 'overdue' ? colors.danger : colors.success
                  }
                  style={styles.statCell}
                />
              </View>

              <View style={styles.actionStack}>
                <Button
                  title="Lanjut ke Check-Out"
                  icon="flag-checkered"
                  size="lg"
                  fullWidth
                  onPress={() => setMode('checkout')}
                />
                <Button
                  title="Buka panel darurat"
                  variant="outline"
                  icon="alarm-light-outline"
                  size="lg"
                  fullWidth
                  onPress={() => navigation.navigate('Emergency')}
                />
              </View>
            </>
          ) : null}

          {mode === 'checkout' && activeTrip ? (
            <>
              <Text style={[Typography.body2, { color: colors.textSecondary }]}>
                Periksa ringkasan perjalanan sebelum menutup status check-in.
              </Text>

              <Card>
                <Text style={[Typography.h4, { color: colors.text, marginBottom: Spacing.sm }]}>
                  Ringkasan check-in
                </Text>
                {[
                  ['Gunung', activeTrip.mountainName],
                  ['Jalur', activeTrip.route],
                  [
                    'Waktu mulai',
                    activeTrip.checkInTime
                      ? formatDateTime(activeTrip.checkInTime)
                      : '-',
                  ],
                  ['Estimasi kembali', activeTrip.estimatedReturnTime || '-'],
                  ['Titik GPS tercatat', `${breadcrumbTrail.length} titik`],
                ].map(([label, value], idx) => (
                  <View
                    key={label}
                    style={[
                      styles.summaryRow,
                      idx > 0 && {
                        borderTopWidth: 1,
                        borderTopColor: colors.borderLight,
                      },
                    ]}
                  >
                    <Text style={[Typography.body2, { color: colors.textSecondary }]}>
                      {label}
                    </Text>
                    <Text style={[Typography.subtitle2, { color: colors.text }]}>
                      {value}
                    </Text>
                  </View>
                ))}
              </Card>

              <View style={styles.actionStack}>
                <Button
                  title="Bagikan kabar selamat"
                  variant="outline"
                  icon="share-variant-outline"
                  size="lg"
                  fullWidth
                  onPress={handleShareSummary}
                />
                <Button
                  title="Konfirmasi Check-Out"
                  icon="check-circle-outline"
                  size="lg"
                  fullWidth
                  onPress={handleConfirmCheckOut}
                />
                <Button
                  title="Kembali ke status aktif"
                  variant="ghost"
                  onPress={() => setMode('active')}
                />
              </View>
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomSheetModal
        visible={pickerOpen}
        onClose={() => {
          setPickerOpen(false);
          setPickerQuery('');
        }}
        title="Pilih gunung tujuan"
      >
        <SearchBar
          value={pickerQuery}
          onChangeText={setPickerQuery}
          placeholder="Cari nama gunung atau provinsi..."
          style={{ marginBottom: Spacing.ms }}
        />
        <View style={styles.pickerList}>
          {filteredMountains.map((m) => {
            const active = m.id === selectedMountainId;
            return (
              <TouchableOpacity
                key={m.id}
                style={[
                  styles.pickerOption,
                  {
                    backgroundColor: active ? colors.primaryFaded : colors.muted,
                    borderColor: active ? colors.primary : colors.borderLight,
                  },
                ]}
                onPress={() => handleSelectMountain(m.id)}
                activeOpacity={0.78}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[Typography.subtitle2, { color: colors.text }]}>
                    {m.name}
                  </Text>
                  <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                    {m.region} · {formatElevationMdpl(m.elevation)}
                  </Text>
                </View>
                {active ? (
                  <Icon name="check-circle" size={20} color={colors.primary} />
                ) : null}
              </TouchableOpacity>
            );
          })}
        </View>
      </BottomSheetModal>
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
  pickerTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
  },
  pickerIcon: {
    width: 42,
    height: 42,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  mapWrap: {
    height: 170,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  mapWrapLarge: {
    height: 210,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  etaSection: {
    gap: Spacing.ms,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  activeHeaderCard: {},
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.ms,
  },
  statCell: {
    width: '48%',
    flexGrow: 1,
  },
  actionStack: {
    gap: Spacing.sm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.ms,
    gap: Spacing.md,
  },
  pickerList: {
    gap: Spacing.sm,
  },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.ms,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    minHeight: 56,
    gap: Spacing.sm,
  },
});

export default CheckInOutScreen;
