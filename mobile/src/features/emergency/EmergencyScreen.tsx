import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Linking,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { StackScreenProps } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MapViewComponent from '../../shared/components/MapView';
import SOSButton from '../../shared/components/SOSButton';
import { useAppDispatch, useAppSelector } from '../../shared/store';
import {
  clearCurrentSOS,
  resolveSOS,
  selectIsSOSActive,
  updateLocation,
} from '../../shared/store/slices/emergencySlice';
import { locationService } from '../../shared/services/location.service';
import { useTheme } from '../../config/ThemeContext';
import { BorderRadius, Spacing, Typography } from '../../config/theme';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ScreenHeader,
  SectionHeader,
} from '../../shared/components/ui';
import type { RootStackParamList } from '../../navigation/types';

type Props = StackScreenProps<RootStackParamList, 'Emergency' | 'SOS'>;

// Verified public Indonesian emergency shortcodes.
const PUBLIC_EMERGENCY_LINES = [
  { name: 'Basarnas', phone: '115', desc: 'Pencarian dan pertolongan', icon: 'shield-alert-outline' },
  { name: 'Darurat', phone: '112', desc: 'Layanan darurat nasional', icon: 'phone-alert' },
  { name: 'BNPB', phone: '117', desc: 'Penanggulangan bencana', icon: 'alert-octagon' },
];

const EmergencyScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const isOnline = useAppSelector((s) => s.offline.isOnline);
  const { currentSOS, lastKnownLocation, emergencyContacts: sliceContacts, isLoading } =
    useAppSelector((s) => s.emergency);
  const isSOSActive = useAppSelector(selectIsSOSActive);

  const [locating, setLocating] = useState(false);
  const [locError, setLocError] = useState<string | null>(null);

  const contacts =
    user?.emergencyContacts && user.emergencyContacts.length > 0
      ? user.emergencyContacts
      : sliceContacts;

  const refreshLocation = useCallback(async () => {
    setLocating(true);
    setLocError(null);
    try {
      const granted = await locationService.requestPermissions();
      if (!granted) {
        setLocError('Izin lokasi belum diberikan.');
        return;
      }
      const pos = await locationService.getCurrentPosition();
      dispatch(updateLocation(pos));
    } catch {
      setLocError('Koordinat GPS belum terbaca. Pastikan GPS aktif.');
    } finally {
      setLocating(false);
    }
  }, [dispatch]);

  useEffect(() => {
    if (!lastKnownLocation) {
      refreshLocation();
    }
  }, [lastKnownLocation, refreshLocation]);

  const callNumber = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert('Tidak dapat menelepon', `Hubungi nomor ${phone} secara manual.`);
    });
  };

  const finishSOS = (title: string, message: string, confirmLabel: string) => {
    Alert.alert(title, message, [
      { text: 'Tetap aktif', style: 'cancel' },
      {
        text: confirmLabel,
        style: 'destructive',
        onPress: async () => {
          if (currentSOS?.id) {
            try {
              await dispatch(resolveSOS(currentSOS.id)).unwrap();
            } catch {
              dispatch(clearCurrentSOS());
            }
          } else {
            dispatch(clearCurrentSOS());
          }
        },
      },
    ]);
  };

  const activeCoords = currentSOS?.location ?? lastKnownLocation;
  const statusRank = (() => {
    switch (currentSOS?.status) {
      case 'activating':
        return 0;
      case 'sending':
        return 1;
      case 'sent':
        return 2;
      case 'acknowledged':
      case 'resolved':
        return 3;
      default:
        return 0;
    }
  })();

  const timelineSteps = [
    { label: 'Sinyal SOS dibuat di perangkat', done: isSOSActive },
    { label: 'Mengirim koordinat GPS ke server', done: statusRank >= 1 },
    { label: 'Diterima server darurat Jejak', done: statusRank >= 2 },
    { label: 'Dikonfirmasi petugas / kontak', done: statusRank >= 3 },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScreenHeader
        title={isSOSActive ? 'SOS Aktif' : 'Panel Darurat'}
        subtitle={
          isOnline
            ? 'Koneksi tersedia'
            : 'Offline: panggilan seluler tetap bisa dicoba'
        }
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {isSOSActive && currentSOS ? (
          <>
            <View
              style={[
                styles.activeBanner,
                { backgroundColor: colors.sos },
              ]}
            >
              <View style={styles.activeBannerRow}>
                <Icon name="alarm-light" size={24} color="#FFFFFF" />
                <View style={{ flex: 1 }}>
                  <Text style={[Typography.h3, { color: '#FFFFFF' }]}>
                    Sinyal darurat aktif
                  </Text>
                  <Text style={[Typography.caption, { color: '#FFFFFF', marginTop: 2 }]}>
                    Status: {currentSOS.status}
                  </Text>
                </View>
              </View>
            </View>

            {activeCoords ? (
              <View style={[styles.mapWrap, { borderColor: colors.border }]}>
                <MapViewComponent
                  centerCoordinate={{
                    latitude: activeCoords.latitude,
                    longitude: activeCoords.longitude,
                  }}
                  zoomLevel={14}
                  style={StyleSheet.absoluteFill}
                  markers={[
                    {
                      id: 'sos-point',
                      coordinate: {
                        latitude: activeCoords.latitude,
                        longitude: activeCoords.longitude,
                      },
                      title: 'Lokasi SOS Anda',
                      isSOS: true,
                    },
                  ]}
                  showUserLocation
                />
              </View>
            ) : null}

            <Card style={styles.timelineCard}>
              <Text style={[Typography.label, { color: colors.text, marginBottom: Spacing.sm }]}>
                Status pengiriman
              </Text>
              {timelineSteps.map((step, idx) => (
                <View
                  key={step.label}
                  style={[
                    styles.stepRow,
                    idx > 0 && {
                      borderTopWidth: 1,
                      borderTopColor: colors.borderLight,
                    },
                  ]}
                >
                  <Icon
                    name={step.done ? 'check-circle' : 'clock-outline'}
                    size={19}
                    color={step.done ? colors.success : colors.textTertiary}
                  />
                  <Text
                    style={[
                      Typography.body2,
                      {
                        color: step.done ? colors.text : colors.textSecondary,
                        flex: 1,
                      },
                    ]}
                  >
                    {step.label}
                  </Text>
                </View>
              ))}
            </Card>

            <View style={styles.resolveRow}>
              <Button
                title="Saya aman"
                icon="check-circle-outline"
                size="lg"
                loading={isLoading}
                onPress={() =>
                  finishSOS(
                    'Konfirmasi kondisi aman',
                    'Pastikan Anda berada di tempat aman sebelum menutup status SOS.',
                    'Saya aman',
                  )
                }
                style={{ flex: 1 }}
              />
              <Button
                title="Batalkan"
                variant="outline"
                size="lg"
                loading={isLoading}
                onPress={() =>
                  finishSOS(
                    'Batalkan SOS',
                    'Tandai sinyal ini sebagai alarm palsu dan hentikan eskalasi?',
                    'Batalkan SOS',
                  )
                }
              />
            </View>
          </>
        ) : (
          <Card style={styles.standbyCard}>
            <Badge variant="destructive" icon="shield-alert-outline">
              Mode siaga
            </Badge>
            <Text
              style={[
                Typography.h3,
                { color: colors.text, textAlign: 'center', marginTop: Spacing.sm },
              ]}
            >
              Butuh bantuan segera?
            </Text>
            <Text
              style={[
                Typography.body2,
                {
                  color: colors.textSecondary,
                  textAlign: 'center',
                  marginTop: 4,
                  marginBottom: Spacing.lg,
                  maxWidth: 290,
                },
              ]}
            >
              Tahan tombol SOS selama 3 detik. Anda masih memiliki 5 detik untuk
              membatalkan sebelum koordinat dikirim.
            </Text>
            <SOSButton variant="pad" />
          </Card>
        )}

        {/* Current GPS Readout */}
        <Card style={styles.coordCard}>
          <View style={styles.coordHeader}>
            <View style={styles.coordTitleRow}>
              <Icon name="crosshairs-gps" size={18} color={colors.primary} />
              <Text style={[Typography.subtitle2, { color: colors.text }]}>
                Koordinat terakhir
              </Text>
            </View>
            <TouchableOpacity
              onPress={refreshLocation}
              disabled={locating}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 6 }}
              accessibilityRole="button"
              accessibilityLabel="Perbarui lokasi GPS"
            >
              {locating ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <Text style={[Typography.buttonSmall, { color: colors.primary }]}>
                  Perbarui
                </Text>
              )}
            </TouchableOpacity>
          </View>
          {activeCoords ? (
            <View style={styles.coordValues}>
              <Text style={[Typography.mono, { color: colors.text }]}>
                {activeCoords.latitude.toFixed(5)}, {activeCoords.longitude.toFixed(5)}
              </Text>
              {typeof activeCoords.altitude === 'number' ? (
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                  Ketinggian GPS: {Math.round(activeCoords.altitude)} m
                </Text>
              ) : null}
            </View>
          ) : (
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              {locError ?? 'Menunggu sinyal GPS...'}
            </Text>
          )}
        </Card>

        {/* User's Saved Emergency Contacts */}
        <View style={styles.section}>
          <SectionHeader
            title="Kontak darurat Anda"
            actionLabel="Kelola"
            onAction={() => navigation.navigate('Main', { screen: 'Profile' })}
          />
          {contacts.length === 0 ? (
            <EmptyState
              icon="account-heart-outline"
              title="Belum ada kontak darurat"
              message="Simpan nomor keluarga atau kerabat di Profil agar bisa langsung dihubungi saat darurat."
              actionLabel="Atur di Profil"
              onAction={() => navigation.navigate('Main', { screen: 'Profile' })}
              compact
            />
          ) : (
            <Card padded={false} style={styles.contactList}>
              {contacts.map((contact, idx) => (
                <View
                  key={contact.id || `${contact.phone}-${idx}`}
                  style={[
                    styles.contactRow,
                    idx > 0 && {
                      borderTopWidth: 1,
                      borderTopColor: colors.borderLight,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.contactIcon,
                      { backgroundColor: colors.primaryFaded },
                    ]}
                  >
                    <Icon name="account-outline" size={20} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text
                      style={[Typography.subtitle2, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {contact.name}
                    </Text>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      {[contact.relationship, contact.phone]
                        .filter(Boolean)
                        .join(' · ')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.callBtn, { backgroundColor: colors.primary }]}
                    onPress={() => callNumber(contact.phone)}
                    activeOpacity={0.8}
                    accessibilityRole="button"
                    accessibilityLabel={`Telepon ${contact.name}`}
                  >
                    <Icon name="phone" size={18} color={colors.onPrimary} />
                  </TouchableOpacity>
                </View>
              ))}
            </Card>
          )}
        </View>

        {/* Official Indonesian Emergency Numbers */}
        <View style={styles.section}>
          <SectionHeader
            title="Layanan darurat resmi"
            subtitle="Nomor publik Indonesia"
          />
          <Card padded={false} style={styles.contactList}>
            {PUBLIC_EMERGENCY_LINES.map((item, idx) => (
              <TouchableOpacity
                key={item.phone}
                style={[
                  styles.contactRow,
                  idx > 0 && {
                    borderTopWidth: 1,
                    borderTopColor: colors.borderLight,
                  },
                ]}
                onPress={() => callNumber(item.phone)}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={`Hubungi ${item.name} di nomor ${item.phone}`}
              >
                <View
                  style={[
                    styles.contactIcon,
                    { backgroundColor: colors.dangerFaded },
                  ]}
                >
                  <Icon name={item.icon} size={20} color={colors.dangerText} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[Typography.subtitle2, { color: colors.text }]}>
                    {item.name}
                  </Text>
                  <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                    {item.desc}
                  </Text>
                </View>
                <View
                  style={[
                    styles.shortcodeBox,
                    { backgroundColor: colors.dangerFaded, borderColor: colors.danger },
                  ]}
                >
                  <Text style={[Typography.monoBold, { color: colors.dangerText }]}>
                    {item.phone}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </Card>
        </View>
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
  standbyCard: {
    alignItems: 'center',
    paddingVertical: Spacing.lg,
  },
  activeBanner: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  activeBannerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
  },
  mapWrap: {
    height: 190,
    borderRadius: BorderRadius.md,
    borderWidth: 1,
    overflow: 'hidden',
  },
  timelineCard: {},
  stepRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    paddingVertical: Spacing.sm,
  },
  resolveRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  coordCard: {
    gap: Spacing.sm,
  },
  coordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  coordTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  coordValues: {
    gap: 2,
  },
  section: {},
  contactList: {
    overflow: 'hidden',
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.ms,
    minHeight: 64,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  callBtn: {
    width: Spacing.minTap,
    height: Spacing.minTap,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  shortcodeBox: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
});

export default EmergencyScreen;
