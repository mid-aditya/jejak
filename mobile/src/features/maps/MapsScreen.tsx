import React, { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import MapViewComponent from '../../shared/components/MapView';
import SOSButton from '../../shared/components/SOSButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../config/theme';
import { Card, SearchBar, Chip, Button } from '../../shared/components/ui';

interface Mountain {
  id: string;
  name: string;
  region: string;
  elevation: number;
  difficulty: number;
  lat: number;
  lng: number;
  routes: number;
  weather: string;
  temp: number;
}

const MOUNTAINS: Mountain[] = [
  { id: '1', name: 'Gunung Gede', region: 'Jawa Barat', elevation: 2958, difficulty: 6, lat: -6.789, lng: 106.822, routes: 3, weather: 'Berawan', temp: 18 },
  { id: '2', name: 'Gunung Rinjani', region: 'Nusa Tenggara Barat', elevation: 3726, difficulty: 8, lat: -8.41, lng: 116.46, routes: 5, weather: 'Cerah', temp: 15 },
  { id: '3', name: 'Gunung Semeru', region: 'Jawa Timur', elevation: 3676, difficulty: 9, lat: -8.108, lng: 112.92, routes: 2, weather: 'Kabut', temp: 10 },
  { id: '4', name: 'Gunung Merbabu', region: 'Jawa Tengah', elevation: 3145, difficulty: 5, lat: -7.455, lng: 110.44, routes: 4, weather: 'Cerah', temp: 14 },
  { id: '5', name: 'Gunung Merapi', region: 'DI Yogyakarta', elevation: 2930, difficulty: 7, lat: -7.541, lng: 110.446, routes: 3, weather: 'Hujan Ringan', temp: 16 },
  { id: '6', name: 'Gunung Bromo', region: 'Jawa Timur', elevation: 2329, difficulty: 4, lat: -7.942, lng: 112.953, routes: 2, weather: 'Berkabut', temp: 12 },
  { id: '7', name: 'Gunung Kerinci', region: 'Sumatra', elevation: 3805, difficulty: 8, lat: -1.697, lng: 101.264, routes: 2, weather: 'Hujan', temp: 12 },
  { id: '8', name: 'Gunung Slamet', region: 'Jawa Tengah', elevation: 3428, difficulty: 7, lat: -7.242, lng: 109.221, routes: 4, weather: 'Berawan', temp: 13 },
  { id: '9', name: 'Gunung Lawu', region: 'Jawa Tengah', elevation: 3265, difficulty: 5, lat: -7.627, lng: 111.192, routes: 3, weather: 'Cerah', temp: 15 },
  { id: '10', name: 'Gunung Prau', region: 'Jawa Tengah', elevation: 2565, difficulty: 3, lat: -7.183, lng: 109.883, routes: 2, weather: 'Cerah', temp: 18 },
];

const REGIONS = ['Semua', 'Jawa', 'Sumatra', 'Kalimantan', 'Sulawesi', 'Bali', 'Nusa Tenggara', 'Maluku', 'Papua'];

const getDifficultyConfig = (level: number) => {
  if (level <= 3) return { label: 'Mudah', color: Colors.success, bg: Colors.successFaded, icon: 'hiking' };
  if (level <= 6) return { label: 'Sedang', color: Colors.warning, bg: Colors.warningFaded, icon: 'mountain' };
  if (level <= 8) return { label: 'Sulit', color: Colors.accent, bg: Colors.accentFaded, icon: 'terrain' };
  return { label: 'Sangat Sulit', color: Colors.danger, bg: Colors.dangerFaded, icon: 'alert-octagon' };
};

const getWeatherConfig = (weather: string) => {
  if (weather === 'Cerah') return { icon: 'weather-sunny', color: Colors.warning, bg: Colors.warningFaded };
  if (weather.includes('Hujan')) return { icon: 'weather-pouring', color: Colors.info, bg: Colors.infoFaded };
  if (weather.includes('Berawan') || weather.includes('Kabut') || weather.includes('Berkabut')) return { icon: 'weather-cloudy', color: Colors.textSecondary, bg: Colors.muted };
  return { icon: 'weather-partly-cloudy', color: Colors.textSecondary, bg: Colors.muted };
};

const DifficultyBadge: React.FC<{ level: number }> = ({ level }) => {
  const config = getDifficultyConfig(level);
  return (
    <View style={[styles.difficultyBadge, { backgroundColor: config.bg }]}>
      <Icon name={config.icon} size={12} color={config.color} style={styles.difficultyIcon} />
      <Text style={[styles.difficultyText, { color: config.color }]}>{config.label} ({level}/10)</Text>
    </View>
  );
};

const WeatherBadge: React.FC<{ weather: string; temp: number }> = ({ weather, temp }) => {
  const config = getWeatherConfig(weather);
  return (
    <View style={[styles.weatherBadge, { backgroundColor: config.bg }]}>
      <Icon name={config.icon} size={12} color={config.color} style={styles.weatherIcon} />
      <Text style={[styles.weatherText, { color: config.color }]}>{weather} · {temp}°C</Text>
    </View>
  );
};

const StatItem: React.FC<{ icon: string; label: string; value: string; color?: string }> = ({ icon, label, value, color }) => (
  <View style={styles.statItem}>
    <Icon name={icon} size={16} color={color || Colors.textSecondary} />
    <View style={styles.statTextWrapper}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  </View>
);

const RegionChip: React.FC<{ label: string; active: boolean; onPress: () => void }> = ({ label, active, onPress }) => (
  <TouchableOpacity
    style={[
      styles.regionChip,
      active && styles.regionChipActive,
    ]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <Text style={[styles.regionChipText, active && styles.regionChipTextActive]}>{label}</Text>
  </TouchableOpacity>
);

const MapsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Semua');
  const [selectedMountain, setSelectedMountain] = useState<Mountain | null>(null);
  const [showCard, setShowCard] = useState(false);

  const filteredMountains = useMemo(() => {
    return MOUNTAINS.filter(m => {
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase());
      const matchRegion = selectedRegion === 'Semua' || m.region.includes(selectedRegion);
      return matchSearch && matchRegion;
    });
  }, [search, selectedRegion]);

  const markers = useMemo(() => filteredMountains.map(m => ({
    id: m.id,
    coordinate: { latitude: m.lat, longitude: m.lng },
    title: m.name,
    type: 'mountain' as const,
    difficulty: m.difficulty,
  })), [filteredMountains]);

  return (
    <View style={styles.container}>
      <MapViewComponent
        centerCoordinate={{ latitude: -6.9, longitude: 110.5 }}
        zoomLevel={5}
        style={StyleSheet.absoluteFillObject}
        markers={markers}
        onMarkerPress={id => {
          const m = MOUNTAINS.find(mt => mt.id === id);
          if (m) {
            setSelectedMountain(m);
            setShowCard(true);
          }
        }}
        showUserLocation
        showBreadcrumb={false}
      />

      {/* Top Overlay Controls */}
      <View style={styles.topOverlay}>
        <SearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Cari gunung, basecamp, rute..."
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipContainer}
          style={styles.chipScroll}
        >
          {REGIONS.map(region => (
            <RegionChip
              key={region}
              label={region}
              active={selectedRegion === region}
              onPress={() => setSelectedRegion(region)}
            />
          ))}
        </ScrollView>
      </View>

      {/* Mountain Detail Card */}
      {showCard && selectedMountain && (
        <Card elevated style={styles.mountainCard}>
          <TouchableOpacity
            style={styles.closeCard}
            onPress={() => setShowCard(false)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Icon name="close" size={22} color={Colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.cardHeader}>
            <View style={styles.cardTitleWrapper}>
              <Text style={styles.mountainName}>{selectedMountain.name}</Text>
              <Text style={styles.mountainRegion}>{selectedMountain.region}</Text>
            </View>
            <WeatherBadge weather={selectedMountain.weather} temp={selectedMountain.temp} />
          </View>

          <DifficultyBadge level={selectedMountain.difficulty} />

          <View style={styles.cardStats}>
            <StatItem icon="terrain" label="Ketinggian" value={`${selectedMountain.elevation} mdpl`} color={Colors.primary} />
            <StatItem icon="map-marker-path" label="Rute" value={`${selectedMountain.routes} rute`} color={Colors.info} />
            <StatItem icon="shield-check" label="Level" value={`${selectedMountain.difficulty}/10`} color={getDifficultyConfig(selectedMountain.difficulty).color} />
          </View>

          <View style={styles.cardActions}>
            <Button
              title="Detail & Rute"
              icon="map-marker"
              onPress={() => navigation.navigate('MountainDetail', { mountain: selectedMountain })}
              style={styles.detailBtn}
            />
            <Button
              title="Peta Offline"
              variant="outline"
              icon="download"
              onPress={() => navigation.navigate('OfflineMapManager')}
              style={styles.offlineBtn}
            />
          </View>
        </Card>
      )}

      {/* Layers Toggle */}
      <View style={[styles.layersToggle, { bottom: showCard ? 220 : 24 }]}>
        <TouchableOpacity style={styles.layerBtn} activeOpacity={0.7}>
          <View style={styles.layerBtnInner}>
            <Icon name="layers" size={20} color={Colors.text} />
          </View>
        </TouchableOpacity>
      </View>

      {/* Quick Actions */}
      <View style={[styles.quickActions, { bottom: showCard ? 220 : 24 }]}>
        <TouchableOpacity style={styles.quickActionBtn} onPress={() => navigation.navigate('OfflineMapManager')} activeOpacity={0.7}>
          <View style={styles.quickActionBtnInner}>
            <Icon name="map-outline" size={20} color={Colors.text} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickActionBtn} onPress={() => navigation.navigate('CheckInOut')} activeOpacity={0.7}>
          <View style={styles.quickActionBtnInner}>
            <Icon name="map-marker-check" size={20} color={Colors.text} />
          </View>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickActionBtn} onPress={() => navigation.navigate('Emergency')} activeOpacity={0.7}>
          <View style={styles.quickActionBtnInner}>
            <Icon name="alert-circle" size={20} color={Colors.text} />
          </View>
        </TouchableOpacity>
      </View>

      {/* SOS Button */}
      <SOSButton />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  topOverlay: {
    position: 'absolute',
    top: 48,
    left: Spacing.screenPadding,
    right: Spacing.screenPadding,
    gap: Spacing.sm,
    zIndex: 10,
  },
  chipScroll: { flexGrow: 0 },
  chipContainer: { gap: Spacing.sm, paddingRight: Spacing.md, paddingBottom: Spacing.xs },
  regionChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadows.sm,
  },
  regionChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  regionChipText: { ...Typography.body2, color: Colors.text, fontWeight: '500' },
  regionChipTextActive: { color: Colors.textInverse, fontWeight: '700' },

  mountainCard: {
    position: 'absolute',
    bottom: 24,
    left: Spacing.screenPadding,
    right: Spacing.screenPadding,
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    maxHeight: '70%',
  },
  closeCard: { position: 'absolute', top: 8, right: 8, zIndex: 1, padding: 4 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: Spacing.sm },
  cardTitleWrapper: { flex: 1, gap: 2 },
  mountainName: { ...Typography.h4, color: Colors.text, fontWeight: '800' },
  mountainRegion: { ...Typography.caption, color: Colors.textSecondary },
  weatherBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: BorderRadius.round,
  },
  weatherIcon: { marginTop: 1 },
  weatherText: { ...Typography.caption, fontWeight: '600' },

  difficultyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.round,
    alignSelf: 'flex-start',
    marginBottom: Spacing.md,
  },
  difficultyIcon: { marginTop: 1 },
  difficultyText: { ...Typography.caption, fontWeight: '700' },

  cardStats: { flexDirection: 'row', gap: Spacing.lg, marginBottom: Spacing.md, paddingVertical: Spacing.sm, borderTopWidth: 1, borderBottomWidth: 1, borderColor: Colors.borderLight },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, flex: 1 },
  statTextWrapper: { gap: 1 },
  statValue: { ...Typography.body2, color: Colors.text, fontWeight: '700' },
  statLabel: { ...Typography.caption, color: Colors.textSecondary },

  cardActions: { flexDirection: 'row', gap: Spacing.sm },
  detailBtn: { flex: 1 },
  offlineBtn: { flex: 1 },

  layersToggle: {
    position: 'absolute',
    right: Spacing.screenPadding,
    zIndex: 5,
  },
  layerBtn: { borderRadius: BorderRadius.round },
  layerBtnInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.md,
  },

  quickActions: {
    position: 'absolute',
    left: Spacing.screenPadding,
    right: Spacing.screenPadding,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 5,
  },
  quickActionBtn: { borderRadius: BorderRadius.round },
  quickActionBtnInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.md,
  },
});

export default MapsScreen;