import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Animated } from 'react-native';
import MapViewComponent from '../../shared/components/MapView';
import SOSButton from '../../shared/components/SOSButton';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { Colors, Typography, Spacing, BorderRadius, Shadows } from '../../config/theme';
import { Card, SearchBar, Chip, Button } from '../../shared/components/ui';
import { useAppSelector } from '../../shared/store';
import type { RootState } from '../../shared/store';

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
  basecamps?: Basecamp[];
  lastUpdated?: string;
}

interface Basecamp {
  id: string;
  name: string;
  elevation: number;
  lat: number;
  lng: number;
  facilities: string[];
  priceRange: string;
  contact?: string;
}

const MOUNTAINS: Mountain[] = [
  {
    id: '1',
    name: 'Gunung Gede',
    region: 'Jawa Barat',
    elevation: 2958,
    difficulty: 6,
    lat: -6.789,
    lng: 106.822,
    routes: 3,
    weather: 'Berawan',
    temp: 18,
    basecamps: [
      { id: 'bc1', name: 'Cibodas', elevation: 1400, lat: -6.742, lng: 106.994, facilities: ['Parkir', 'Toilet', 'Warung', 'Pos Piket'], priceRange: 'Rp 25.000 - 50.000', contact: '0812-xxxx-xxxx' },
      { id: 'bc2', name: 'Kandang Badak', elevation: 2200, lat: -6.785, lng: 106.985, facilities: ['Camping', 'Air Mata', 'Pos Piket'], priceRange: 'Rp 15.000 - 30.000', contact: '0813-xxxx-xxxx' },
    ],
    lastUpdated: '2024-01-15',
  },
  {
    id: '2',
    name: 'Gunung Rinjani',
    region: 'Nusa Tenggara Barat',
    elevation: 3726,
    difficulty: 8,
    lat: -8.41,
    lng: 116.46,
    routes: 5,
    weather: 'Cerah',
    temp: 15,
    basecamps: [
      { id: 'bc3', name: 'Sembalun', elevation: 1150, lat: -8.45, lng: 116.44, facilities: ['Homestay', 'Restoran', 'Parkir', 'Rental Alat', 'Pos Piket', 'Klinik'], priceRange: 'Rp 100.000 - 300.000', contact: '0819-xxxx-xxxx' },
      { id: 'bc4', name: 'Senaru', elevation: 600, lat: -8.29, lng: 116.38, facilities: ['Homestay', 'Warung', 'Air Bersih', 'Pos Piket'], priceRange: 'Rp 75.000 - 200.000', contact: '0818-xxxx-xxxx' },
    ],
    lastUpdated: '2024-01-14',
  },
  {
    id: '3',
    name: 'Gunung Semeru',
    region: 'Jawa Timur',
    elevation: 3676,
    difficulty: 9,
    lat: -8.108,
    lng: 112.92,
    routes: 2,
    weather: 'Kabut',
    temp: 10,
    basecamps: [
      { id: 'bc5', name: 'Ranu Pani', elevation: 2200, lat: -8.07, lng: 112.93, facilities: ['Homestay', 'Warung', 'Pos Piket', 'Camping', 'Air Bersih'], priceRange: 'Rp 50.000 - 150.000', contact: '0817-xxxx-xxxx' },
    ],
    lastUpdated: '2024-01-13',
  },
  {
    id: '4',
    name: 'Gunung Merbabu',
    region: 'Jawa Tengah',
    elevation: 3145,
    difficulty: 5,
    lat: -7.455,
    lng: 110.44,
    routes: 4,
    weather: 'Cerah',
    temp: 14,
    basecamps: [
      { id: 'bc6', name: 'Selo', elevation: 1500, lat: -7.48, lng: 110.45, facilities: ['Homestay', 'Restoran', 'Parkir', 'Rental Alat', 'Pos Piket'], priceRange: 'Rp 75.000 - 200.000', contact: '0816-xxxx-xxxx' },
      { id: 'bc7', name: 'Wekas', elevation: 1400, lat: -7.43, lng: 110.42, facilities: ['Camping', 'Warung', 'Pos Piket', 'Air Mata'], priceRange: 'Rp 25.000 - 50.000', contact: '0815-xxxx-xxxx' },
    ],
    lastUpdated: '2024-01-12',
  },
  {
    id: '5',
    name: 'Gunung Merapi',
    region: 'DI Yogyakarta',
    elevation: 2930,
    difficulty: 7,
    lat: -7.541,
    lng: 110.446,
    routes: 3,
    weather: 'Hujan Ringan',
    temp: 16,
    basecamps: [
      { id: 'bc8', name: 'Kaliurang', elevation: 900, lat: -7.58, lng: 110.43, facilities: ['Hotel', 'Restoran', 'Klinik', 'Parkir', 'Pos Piket', 'Museum'], priceRange: 'Rp 200.000 - 500.000', contact: '0814-xxxx-xxxx' },
      { id: 'bc9', name: 'Selo', elevation: 1500, lat: -7.48, lng: 110.45, facilities: ['Homestay', 'Warung', 'Pos Piket', 'Camping'], priceRange: 'Rp 50.000 - 100.000', contact: '0813-xxxx-xxxx' },
    ],
    lastUpdated: '2024-01-11',
  },
  {
    id: '6',
    name: 'Gunung Bromo',
    region: 'Jawa Timur',
    elevation: 2329,
    difficulty: 4,
    lat: -7.942,
    lng: 112.953,
    routes: 2,
    weather: 'Berkabut',
    temp: 12,
    basecamps: [
      { id: 'bc10', name: 'Cemoro Lawang', elevation: 2200, lat: -7.94, lng: 112.95, facilities: ['Hotel', 'Homestay', 'Restoran', 'Parkir', 'Rental Jeep', 'Pos Piket'], priceRange: 'Rp 150.000 - 400.000', contact: '0812-xxxx-xxxx' },
    ],
    lastUpdated: '2024-01-10',
  },
  {
    id: '7',
    name: 'Gunung Kerinci',
    region: 'Sumatra',
    elevation: 3805,
    difficulty: 8,
    lat: -1.697,
    lng: 101.264,
    routes: 2,
    weather: 'Hujan',
    temp: 12,
    basecamps: [
      { id: 'bc11', name: 'Kersik Tuo', elevation: 1500, lat: -1.72, lng: 101.25, facilities: ['Homestay', 'Warung', 'Pos Piket', 'Camping', 'Air Bersih'], priceRange: 'Rp 75.000 - 200.000', contact: '0811-xxxx-xxxx' },
    ],
    lastUpdated: '2024-01-09',
  },
  {
    id: '8',
    name: 'Gunung Slamet',
    region: 'Jawa Tengah',
    elevation: 3428,
    difficulty: 7,
    lat: -7.242,
    lng: 109.221,
    routes: 4,
    weather: 'Berawan',
    temp: 13,
    basecamps: [
      { id: 'bc12', name: 'Baturaden', elevation: 650, lat: -7.28, lng: 109.24, facilities: ['Hotel', 'Restoran', 'Kolam Renang', 'Parkir', 'Pos Piket', 'Wisata'], priceRange: 'Rp 200.000 - 500.000', contact: '0810-xxxx-xxxx' },
      { id: 'bc13', name: 'Guci', elevation: 1050, lat: -7.22, lng: 109.21, facilities: ['Hotel', 'Air Panas', 'Restoran', 'Pos Piket', 'Parkir'], priceRange: 'Rp 150.000 - 350.000', contact: '0819-xxxx-xxxx' },
    ],
    lastUpdated: '2024-01-08',
  },
  {
    id: '9',
    name: 'Gunung Lawu',
    region: 'Jawa Tengah',
    elevation: 3265,
    difficulty: 5,
    lat: -7.627,
    lng: 111.192,
    routes: 3,
    weather: 'Cerah',
    temp: 15,
    basecamps: [
      { id: 'bc14', name: 'Cemoro Sewu', elevation: 1800, lat: -7.63, lng: 111.18, facilities: ['Homestay', 'Warung', 'Pos Piket', 'Camping', 'Air Bersih'], priceRange: 'Rp 50.000 - 100.000', contact: '0818-xxxx-xxxx' },
      { id: 'bc15', name: 'Sarasah', elevation: 1600, lat: -7.61, lng: 111.20, facilities: ['Camping', 'Pos Piket', 'Air Mata'], priceRange: 'Rp 25.000 - 40.000', contact: '0817-xxxx-xxxx' },
    ],
    lastUpdated: '2024-01-07',
  },
  {
    id: '10',
    name: 'Gunung Prau',
    region: 'Jawa Tengah',
    elevation: 2565,
    difficulty: 3,
    lat: -7.183,
    lng: 109.883,
    routes: 2,
    weather: 'Cerah',
    temp: 18,
    basecamps: [
      { id: 'bc16', name: 'Dieng', elevation: 2000, lat: -7.20, lng: 109.90, facilities: ['Homestay', 'Warung', 'Wisata', 'Parkir', 'Pos Piket', 'Air Panas'], priceRange: 'Rp 75.000 - 200.000', contact: '0816-xxxx-xxxx' },
    ],
    lastUpdated: '2024-01-06',
  },
];

const REGIONS = ['Semua', 'Jawa', 'Sumatra', 'Kalimantan', 'Sulawesi', 'Bali', 'Nusa Tenggara', 'Maluku', 'Papua'];

const LAYER_OPTIONS = [
  { id: 'mountains', label: 'Gunung', icon: 'mountain', color: Colors.primary, enabled: true },
  { id: 'basecamps', label: 'Basecamp', icon: 'tent', color: Colors.info, enabled: true },
  { id: 'trails', label: 'Jalur Pendakian', icon: 'map-marker-path', color: Colors.accent, enabled: false },
  { id: 'water', label: 'Sumber Air', icon: 'water', color: Colors.info, enabled: false },
  { id: 'danger', label: 'Zona Bahaya', icon: 'alert-octagon', color: Colors.danger, enabled: false },
  { id: 'weather', label: 'Cuaca Real-time', icon: 'weather-partly-cloudy', color: Colors.warning, enabled: false },
];

const getDifficultyConfig = (level: number) => {
  if (level <= 3) return { label: 'Mudah', color: Colors.success, bg: Colors.successFaded, icon: 'hiking', text: 'Mudah (1-3)' };
  if (level <= 6) return { label: 'Sedang', color: Colors.warning, bg: Colors.warningFaded, icon: 'mountain', text: 'Sedang (4-6)' };
  if (level <= 8) return { label: 'Sulit', color: Colors.accent, bg: Colors.accentFaded, icon: 'terrain', text: 'Sulit (7-8)' };
  return { label: 'Sangat Sulit', color: Colors.danger, bg: Colors.dangerFaded, icon: 'alert-octagon', text: 'Sangat Sulit (9-10)' };
};

const getWeatherConfig = (weather: string) => {
  if (weather === 'Cerah') return { icon: 'weather-sunny', color: Colors.warning, bg: Colors.warningFaded };
  if (weather.includes('Hujan')) return { icon: 'weather-pouring', color: Colors.info, bg: Colors.infoFaded };
  if (weather.includes('Berawan') || weather.includes('Kabut') || weather.includes('Berkabut')) return { icon: 'weather-cloudy', color: Colors.textSecondary, bg: Colors.muted };
  return { icon: 'weather-partly-cloudy', color: Colors.textSecondary, bg: Colors.muted };
};

const DifficultyBadge: React.FC<{ level: number; size?: 'sm' | 'md' | 'lg' }> = ({ level, size = 'md' }) => {
  const config = getDifficultyConfig(level);
  const sizeStyles = {
    sm: { paddingH: 8, paddingV: 3, fontSize: 10, iconSize: 11, radius: 12 },
    md: { paddingH: 10, paddingV: 4, fontSize: 11, iconSize: 12, radius: 16 },
    lg: { paddingH: 12, paddingV: 6, fontSize: 12, iconSize: 14, radius: 20 },
  };
  const s = sizeStyles[size];
  return (
    <View style={[{ backgroundColor: config.bg, borderRadius: s.radius, paddingHorizontal: s.paddingH, paddingVertical: s.paddingV, flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
      <Icon name={config.icon} size={s.iconSize} color={config.color} />
      <Text style={{ ...Typography.caption, fontSize: s.fontSize, fontWeight: '700', color: config.color }}>
        {config.label} ({level}/10)
      </Text>
    </View>
  );
};

const WeatherBadge: React.FC<{ weather: string; temp: number; size?: 'sm' | 'md' }> = ({ weather, temp, size = 'md' }) => {
  const config = getWeatherConfig(weather);
  const sizeStyles = {
    sm: { paddingH: 8, paddingV: 3, fontSize: 10, iconSize: 11, radius: 12 },
    md: { paddingH: 10, paddingV: 4, fontSize: 11, iconSize: 12, radius: 16 },
  };
  const s = sizeStyles[size];
  return (
    <View style={[{ backgroundColor: config.bg, borderRadius: s.radius, paddingHorizontal: s.paddingH, paddingVertical: s.paddingV, flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
      <Icon name={config.icon} size={s.iconSize} color={config.color} />
      <Text style={{ ...Typography.caption, fontSize: s.fontSize, fontWeight: '600', color: config.color }}>
        {weather} · {temp}°C
      </Text>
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

const LayerToggle: React.FC<{ layers: typeof LAYER_OPTIONS; onToggle: (id: string) => void }> = ({ layers, onToggle }) => (
  <View style={styles.layerToggle}>
    {layers.map((layer) => (
      <TouchableOpacity
        key={layer.id}
        style={[
          styles.layerBtn,
          layer.enabled && styles.layerBtnActive,
          { borderColor: layer.color },
        ]}
        onPress={() => onToggle(layer.id)}
        activeOpacity={0.7}
      >
        <Icon name={layer.icon} size={20} color={layer.enabled ? layer.color : Colors.textTertiary} />
      </TouchableOpacity>
    ))}
  </View>
);

const BasecampRow: React.FC<{
  basecamp: Basecamp;
  onPress: () => void;
}> = ({ basecamp, onPress }) => (
  <TouchableOpacity style={styles.basecampRow} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.basecampIconWrapper}>
      <Icon name="tent" size={20} color={Colors.info} />
    </View>
    <View style={styles.basecampInfo}>
      <Text style={styles.basecampName}>{basecamp.name}</Text>
      <View style={styles.basecampMeta}>
        <Text style={styles.basecampMetaText}>{basecamp.elevation} mdpl</Text>
        <Text style={styles.basecampMetaDot}>&bull;</Text>
        <Text style={styles.basecampMetaText}>{basecamp.priceRange}</Text>
      </View>
      <View style={styles.basecampFacilities}>
        {basecamp.facilities.slice(0, 4).map((f, i) => (
          <View key={i} style={styles.facilityTag}>
            <Text style={styles.facilityText}>{f}</Text>
          </View>
        ))}
        {basecamp.facilities.length > 4 && (
          <View style={styles.facilityTagMore}>
            <Text style={styles.facilityText}>+{basecamp.facilities.length - 4} lagi</Text>
          </View>
        )}
      </View>
    </View>
    <Icon name="chevron-right" size={18} color={Colors.textTertiary} />
  </TouchableOpacity>
);

const QuickActionBtn: React.FC<{
  icon: string;
  label: string;
  color: string;
  bg: string;
  onPress: () => void;
  badge?: number;
}> = ({ icon, label, color, bg, onPress, badge }) => (
  <TouchableOpacity style={[styles.quickActionBtn, { backgroundColor: bg }]} onPress={onPress} activeOpacity={0.8}>
    <View style={styles.quickActionIconWrapper}>
      <Icon name={icon} size={22} color={color} />
      {badge && badge > 0 && (
        <View style={styles.quickActionBadge}>
          <Text style={styles.quickActionBadgeText}>{badge > 9 ? '9+' : badge}</Text>
        </View>
      )}
    </View>
    <Text style={[styles.quickActionLabel, { color }]}>{label}</Text>
  </TouchableOpacity>
);

const MapsScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const user = useAppSelector((state: RootState) => state.auth.user);
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState('Semua');
  const [selectedMountain, setSelectedMountain] = useState<Mountain | null>(null);
  const [showCard, setShowCard] = useState(false);
  const [cardHeight, setCardHeight] = useState(new Animated.Value(0));
  const [activeLayers, setActiveLayers] = useState<Set<string>>(new Set(['mountains', 'basecamps']));
  const [showLayerPanel, setShowLayerPanel] = useState(false);

  const filteredMountains = useMemo(() => {
    return MOUNTAINS.filter(m => {
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.region.toLowerCase().includes(search.toLowerCase());
      const matchRegion = selectedRegion === 'Semua' || m.region.includes(selectedRegion);
      return matchSearch && matchRegion;
    });
  }, [search, selectedRegion]);

  const markers = useMemo(() => {
    const result: any[] = [];
    filteredMountains.forEach(m => {
      // Mountain marker
      result.push({
        id: `mountain-${m.id}`,
        coordinate: { latitude: m.lat, longitude: m.lng },
        title: m.name,
        type: 'mountain',
        difficulty: m.difficulty,
      });
      // Basecamp markers
      m.basecamps?.forEach(bc => {
        result.push({
          id: `basecamp-${bc.id}`,
          coordinate: { latitude: bc.lat, longitude: bc.lng },
          title: bc.name,
          type: 'restpost',
        });
      });
    });
    return result;
  }, [filteredMountains]);

  const handleLayerToggle = useCallback((layerId: string) => {
    setActiveLayers(prev => {
      const next = new Set(prev);
      if (next.has(layerId)) next.delete(layerId);
      else next.add(layerId);
      return next;
    });
  }, []);

  const handleMarkerPress = useCallback((id: string) => {
    const mountainId = id.replace('mountain-', '').replace('basecamp-', '');
    const mountain = MOUNTAINS.find(m => m.id === mountainId || m.basecamps?.some(bc => bc.id === mountainId));
    if (mountain) {
      setSelectedMountain(mountain);
      setShowCard(true);
      Animated.timing(cardHeight, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    }
  }, []);

  const handleCloseCard = useCallback(() => {
    Animated.timing(cardHeight, { toValue: 0, duration: 250, useNativeDriver: true }).start(() => {
      setShowCard(false);
      setSelectedMountain(null);
    });
  }, []);

  return (
    <View style={styles.container}>
      <MapViewComponent
        centerCoordinate={{ latitude: -6.9, longitude: 110.5 }}
        zoomLevel={5}
        style={StyleSheet.absoluteFillObject}
        markers={markers}
        onMarkerPress={handleMarkerPress}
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

      {/* Mountain Detail Card - Animated Bottom Sheet */}
      {showCard && selectedMountain && (
        <Animated.View
          style={[
            styles.mountainCard,
            {
              transform: [{ translateY: cardHeight.interpolate({
                inputRange: [0, 1],
                outputRange: [300, 0],
              })}],
            },
          ]}
        >
          <TouchableOpacity
            style={styles.closeCard}
            onPress={handleCloseCard}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Ionicons name="chevron-down" size={28} color={Colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.cardHeader}>
            <View style={styles.cardTitleWrapper}>
              <Text style={styles.mountainName}>{selectedMountain.name}</Text>
              <View style={styles.mountainMeta}>
                <Icon name="map-marker" size={13} color={Colors.textTertiary} />
                <Text style={styles.mountainRegion}>{selectedMountain.region}</Text>
                <Text style={styles.mountainMetaDot}>&bull;</Text>
                <Icon name="update" size={13} color={Colors.textTertiary} />
                <Text style={styles.mountainRegion}>Diperbarui {selectedMountain.lastUpdated}</Text>
              </View>
            </View>
            <WeatherBadge weather={selectedMountain.weather} temp={selectedMountain.temp} />
          </View>

          <DifficultyBadge level={selectedMountain.difficulty} size="lg" />

          <View style={styles.cardStats}>
            <StatItem icon="terrain" label="Ketinggian" value={`${selectedMountain.elevation} mdpl`} color={Colors.primary} />
            <StatItem icon="map-marker-path" label="Rute Resmi" value={`${selectedMountain.routes} rute`} color={Colors.info} />
            <StatItem icon="shield-check" label="Level" value={`${selectedMountain.difficulty}/10`} color={getDifficultyConfig(selectedMountain.difficulty).color} />
          </View>

          {/* Basecamps */}
          {selectedMountain.basecamps && selectedMountain.basecamps.length > 0 && (
            <View style={styles.basecampsSection}>
              <View style={styles.basecampsHeader}>
                <View style={styles.basecampsHeaderLeft}>
                  <Icon name="tent" size={18} color={Colors.info} />
                  <Text style={styles.basecampsTitle}>Basecamp ({selectedMountain.basecamps.length})</Text>
                </View>
              </View>
              <View style={styles.basecampsList}>
                {selectedMountain.basecamps.map(bc => (
                  <BasecampRow
                    key={bc.id}
                    basecamp={bc}
                    onPress={() => navigation.navigate('BasecampDetail', { basecamp: bc, mountain: selectedMountain })}
                  />
                ))}
              </View>
            </View>
          )}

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
        </Animated.View>
      )}

      {/* Layer Toggle Button */}
      <TouchableOpacity
        style={[styles.layersToggleBtn, { bottom: showCard ? 220 : 24 }]}
        onPress={() => setShowLayerPanel(true)}
        activeOpacity={0.7}
      >
        <View style={styles.layersToggleBtnInner}>
          <Icon name="layers" size={22} color={Colors.text} />
          {activeLayers.size > 2 && (
            <View style={styles.layersBadge}>
              <Text style={styles.layersBadgeText}>{activeLayers.size}</Text>
            </View>
          )}
        </View>
      </TouchableOpacity>

      {/* Quick Actions */}
      <View style={[styles.quickActions, { bottom: showCard ? 220 : 24 }]}>
        <QuickActionBtn
          icon="map-outline"
          label="Offline Map"
          color={Colors.primary}
          bg={Colors.primaryFaded}
          onPress={() => navigation.navigate('OfflineMapManager')}
        />
        <QuickActionBtn
          icon="map-marker-check"
          label="Check-in/Out"
          color={Colors.info}
          bg={Colors.infoFaded}
          onPress={() => navigation.navigate('CheckInOut')}
        />
        <QuickActionBtn
          icon="alert-circle"
          label="Darurat"
          color={Colors.danger}
          bg={Colors.dangerFaded}
          onPress={() => navigation.navigate('Emergency')}
          badge={0}
        />
      </View>

      {/* SOS Button */}
      <SOSButton />

      {/* Layer Panel Modal */}
      {showLayerPanel && (
        <TouchableOpacity style={styles.modalOverlay} onPress={() => setShowLayerPanel(false)} activeOpacity={1}>
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Layer Peta</Text>
            <Text style={styles.modalSubtitle}>Aktifkan/nonaktifkan layer untuk customisasi tampilan</Text>
            <View style={styles.modalLayersList}>
              {LAYER_OPTIONS.map(layer => (
                <TouchableOpacity
                  key={layer.id}
                  style={styles.modalLayerRow}
                  onPress={() => handleLayerToggle(layer.id)}
                  activeOpacity={0.7}
                >
                  <View style={[{ backgroundColor: layer.color }, styles.modalLayerIcon]}>
                    <Icon name={layer.icon} size={20} color={Colors.textInverse} />
                  </View>
                  <Text style={styles.modalLayerLabel}>{layer.label}</Text>
                  <View
                    style={[
                      styles.modalLayerSwitch,
                      activeLayers.has(layer.id) && styles.modalLayerSwitchOn,
                      { backgroundColor: activeLayers.has(layer.id) ? layer.color : Colors.border },
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </View>
            <TouchableOpacity style={styles.modalCloseBtn} onPress={() => setShowLayerPanel(false)} activeOpacity={0.7}>
              <Text style={styles.modalCloseBtnText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      )}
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
    bottom: 0,
    left: 0,
    right: 0,
    padding: Spacing.md,
    paddingBottom: Spacing.xl + 24,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    backgroundColor: Colors.surface,
    maxHeight: '75%',
    ...Shadows.xl,
  },
  closeCard: { position: 'absolute', top: 8, right: 8, zIndex: 1, padding: 4 },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: Spacing.sm },
  cardTitleWrapper: { flex: 1, gap: 4 },
  mountainName: { ...Typography.h4, color: Colors.text, fontWeight: '800' },
  mountainMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  mountainRegion: { ...Typography.caption, color: Colors.textSecondary },
  mountainMetaDot: { ...Typography.caption, color: Colors.textTertiary },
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
    alignSelf: 'flex-start',
    marginBottom: Spacing.md,
  },

  cardStats: { flexDirection: 'row', gap: Spacing.lg, marginBottom: Spacing.md, paddingVertical: Spacing.sm, borderTopWidth: 1, borderBottomWidth: 1, borderColor: Colors.borderLight },
  statItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, flex: 1 },
  statTextWrapper: { gap: 1 },
  statValue: { ...Typography.body2, color: Colors.text, fontWeight: '700' },
  statLabel: { ...Typography.caption, color: Colors.textSecondary },

  basecampsSection: { marginBottom: Spacing.md },
  basecampsHeader: { marginBottom: Spacing.sm },
  basecampsHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  basecampsTitle: { ...Typography.subtitle2, color: Colors.text, fontWeight: '700' },
  basecampsList: { gap: Spacing.sm, maxHeight: 200 },

  basecampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.muted,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  basecampIconWrapper: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.infoFaded,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  basecampInfo: { flex: 1, gap: 4, minWidth: 0 },
  basecampName: { ...Typography.body1, color: Colors.text, fontWeight: '600' },
  basecampMeta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  basecampMetaText: { ...Typography.caption, color: Colors.textSecondary },
  basecampMetaDot: { ...Typography.caption, color: Colors.textTertiary },
  basecampFacilities: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  facilityTag: { backgroundColor: Colors.surface, paddingHorizontal: 8, paddingVertical: 2, borderRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.borderLight },
  facilityText: { ...Typography.caption, color: Colors.textSecondary, fontSize: 10 },
  facilityTagMore: { backgroundColor: Colors.primaryFaded, paddingHorizontal: 8, paddingVertical: 2, borderRadius: BorderRadius.sm },
  facilityTextMore: { ...Typography.caption, color: Colors.primary, fontSize: 10, fontWeight: '600' },

  cardActions: { flexDirection: 'row', gap: Spacing.sm },
  detailBtn: { flex: 1 },
  offlineBtn: { flex: 1 },

  layerToggle: {
    flexDirection: 'row',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  layerBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  layerBtnActive: {
    backgroundColor: Colors.primaryFaded,
    borderColor: Colors.primary,
  },

  layersToggleBtn: {
    position: 'absolute',
    right: Spacing.screenPadding,
    bottom: 24,
    zIndex: 5,
  },
  layersToggleBtnInner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.md,
  },
  layersBadge: {
    position: 'absolute',
    top: 2,
    right: 2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: Colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  layersBadgeText: { ...Typography.caption, color: Colors.textInverse, fontWeight: '700', fontSize: 10 },

  quickActions: {
    position: 'absolute',
    left: Spacing.screenPadding,
    right: Spacing.screenPadding,
    bottom: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    zIndex: 5,
  },
  quickActionBtn: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xs,
    borderRadius: BorderRadius.round,
    marginHorizontal: 4,
    ...Shadows.md,
  },
  quickActionIconWrapper: {
    position: 'relative',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.borderLight,
    ...Shadows.sm,
  },
  quickActionBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: Colors.danger,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  quickActionBadgeText: { ...Typography.caption, color: Colors.textInverse, fontWeight: '700', fontSize: 9 },
  quickActionLabel: { ...Typography.caption, fontWeight: '600', textAlign: 'center' },

  // Layer Panel Modal
  modalOverlay: { flex: 1, backgroundColor: Colors.overlay, justifyContent: 'flex-end' },
  modalContent: { backgroundColor: Colors.surface, borderTopLeftRadius: BorderRadius.xl, borderTopRightRadius: BorderRadius.xl, padding: Spacing.xl, paddingBottom: Spacing.xxxl, gap: Spacing.lg },
  modalHandle: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, marginBottom: Spacing.md },
  modalTitle: { ...Typography.h3, color: Colors.text, fontWeight: '700', textAlign: 'center' },
  modalSubtitle: { ...Typography.body2, color: Colors.textSecondary, textAlign: 'center' },
  modalLayersList: { gap: Spacing.md },
  modalLayerRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md, backgroundColor: Colors.muted, borderRadius: BorderRadius.lg },
  modalLayerIcon: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  modalLayerLabel: { flex: 1, ...Typography.body1, color: Colors.text, fontWeight: '500' },
  modalLayerSwitch: { width: 44, height: 24, borderRadius: 12, justifyContent: 'center', paddingHorizontal: 2 },
  modalLayerSwitchOn: { justifyContent: 'flex-end' },
  modalCloseBtn: { backgroundColor: Colors.primary, paddingVertical: Spacing.md, borderRadius: BorderRadius.lg, alignItems: 'center', marginTop: Spacing.md },
  modalCloseBtnText: { ...Typography.button, color: Colors.textInverse, fontWeight: '600' },
});

export default MapsScreen;