import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  FlatList,
  Switch,
  useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import MapViewComponent, { MapMarker } from '../../shared/components/MapView';
import SOSButton from '../../shared/components/SOSButton';
import { useTheme } from '../../config/ThemeContext';
import {
  BorderRadius,
  FontStyle,
  getDifficultyStyle,
  Shadows,
  Spacing,
  Typography,
} from '../../config/theme';
import {
  BottomSheetModal,
  Button,
  Card,
  Chip,
  DifficultyMeter,
  EmptyState,
  SearchBar,
} from '../../shared/components/ui';
import {
  Basecamp,
  fetchMountains,
  formatCoords,
  formatElevationMdpl,
  Mountain,
  MOUNTAIN_REGIONS,
  MOUNTAINS_CATALOG,
} from '../../shared/data/mountains';
import type { MainTabScreenProps } from '../../navigation/types';

type Props = MainTabScreenProps<'Maps'>;

const INDONESIA_CENTER = { latitude: -7.2, longitude: 110.5 };
const INDONESIA_ZOOM = 5.4;

const MapsScreen: React.FC<Props> = ({ navigation }) => {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const numColumns = width >= 640 ? 2 : 1;

  const [mountains, setMountains] = useState<Mountain[]>(MOUNTAINS_CATALOG);
  const [source, setSource] = useState<'api' | 'catalog'>('catalog');
  const [search, setSearch] = useState('');
  const [selectedRegion, setSelectedRegion] = useState<string>('Semua');
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [selectedMountain, setSelectedMountain] = useState<Mountain | null>(null);
  const [expandedBasecampId, setExpandedBasecampId] = useState<string | null>(null);
  const [showLayerSheet, setShowLayerSheet] = useState(false);
  const [showMountainsLayer, setShowMountainsLayer] = useState(true);
  const [showBasecampsLayer, setShowBasecampsLayer] = useState(true);
  const [camera, setCamera] = useState({
    center: INDONESIA_CENTER,
    zoom: INDONESIA_ZOOM,
  });

  useEffect(() => {
    let active = true;
    fetchMountains().then((res) => {
      if (!active) return;
      setMountains(res.mountains);
      setSource(res.source);
    });
    return () => {
      active = false;
    };
  }, []);

  const filteredMountains = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mountains.filter((m) => {
      const matchRegion =
        selectedRegion === 'Semua' ||
        m.island === selectedRegion ||
        m.region.toLowerCase().includes(selectedRegion.toLowerCase());
      if (!matchRegion) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.region.toLowerCase().includes(q) ||
        m.basecamps.some((bc) => bc.name.toLowerCase().includes(q)) ||
        m.routes.some((rt) => rt.name.toLowerCase().includes(q))
      );
    });
  }, [mountains, search, selectedRegion]);

  const markers = useMemo<MapMarker[]>(() => {
    const list: MapMarker[] = [];
    filteredMountains.forEach((m) => {
      if (showMountainsLayer) {
        list.push({
          id: `mountain:${m.id}`,
          coordinate: { latitude: m.lat, longitude: m.lng },
          title: m.name,
          type: 'mountain',
          difficulty: m.difficulty,
        });
      }
      if (showBasecampsLayer) {
        m.basecamps.forEach((bc) => {
          list.push({
            id: `basecamp:${m.id}:${bc.id}`,
            coordinate: { latitude: bc.lat, longitude: bc.lng },
            title: bc.name,
            type: 'restpost',
          });
        });
      }
    });
    return list;
  }, [filteredMountains, showMountainsLayer, showBasecampsLayer]);

  const handleSelectMountain = useCallback((mountain: Mountain, basecampId?: string) => {
    setSelectedMountain(mountain);
    setExpandedBasecampId(basecampId ?? null);
    setCamera({
      center: { latitude: mountain.lat, longitude: mountain.lng },
      zoom: 10.5,
    });
  }, []);

  const handleMarkerPress = useCallback(
    (markerId: string) => {
      const [, mountainId, basecampId] = markerId.split(':');
      const found = mountains.find((m) => m.id === mountainId);
      if (found) {
        handleSelectMountain(found, basecampId);
      }
    },
    [mountains, handleSelectMountain],
  );

  const handleResetView = useCallback(() => {
    setSelectedMountain(null);
    setExpandedBasecampId(null);
    setCamera({ center: INDONESIA_CENTER, zoom: INDONESIA_ZOOM });
  }, []);

  const clearFilters = useCallback(() => {
    setSearch('');
    setSelectedRegion('Semua');
  }, []);

  const renderBasecampRow = (bc: Basecamp) => {
    const expanded = expandedBasecampId === bc.id;
    return (
      <TouchableOpacity
        key={bc.id}
        style={[
          styles.basecampCard,
          { backgroundColor: colors.muted, borderColor: colors.borderLight },
        ]}
        activeOpacity={0.78}
        onPress={() => setExpandedBasecampId(expanded ? null : bc.id)}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
      >
        <View style={styles.basecampHeader}>
          <View
            style={[
              styles.basecampIcon,
              { backgroundColor: colors.primaryFaded },
            ]}
          >
            <Icon name="tent" size={16} color={colors.primary} />
          </View>
          <View style={styles.basecampTitleWrap}>
            <Text style={[Typography.subtitle2, { color: colors.text }]}>
              {bc.name}
            </Text>
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              {formatElevationMdpl(bc.elevation)} · {bc.facilities.length} fasilitas
            </Text>
          </View>
          <Icon
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={colors.textSecondary}
          />
        </View>
        {expanded ? (
          <View style={[styles.basecampDetail, { borderTopColor: colors.border }]}>
            <Text style={[Typography.monoSm, { color: colors.textTertiary }]}>
              Koordinat: {formatCoords(bc.lat, bc.lng)}
            </Text>
            {bc.facilities.length > 0 ? (
              <View style={styles.facilityWrap}>
                {bc.facilities.map((fac) => (
                  <View
                    key={fac}
                    style={[
                      styles.facilityTag,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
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
          </View>
        ) : null}
      </TouchableOpacity>
    );
  };

  const renderListItem = ({ item }: { item: Mountain }) => (
    <Card
      style={[styles.listCard, numColumns > 1 && styles.listCardGrid]}
      onPress={() => navigation.navigate('MountainDetail', { mountain: item })}
      accessibilityLabel={`Detail ${item.name}`}
    >
      <View style={styles.listCardTop}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            style={[Typography.h4, { color: colors.text }]}
            numberOfLines={1}
          >
            {item.name}
          </Text>
          <Text
            style={[Typography.caption, { color: colors.textSecondary, marginTop: 2 }]}
            numberOfLines={1}
          >
            {item.region}
          </Text>
        </View>
        <View style={styles.listElevBox}>
          <Text style={[Typography.elevationMd, { color: colors.primary }]}>
            {item.elevation.toLocaleString('id-ID')}
          </Text>
          <Text style={[Typography.monoSm, { color: colors.textTertiary }]}>
            mdpl
          </Text>
        </View>
      </View>

      <DifficultyMeter level={item.difficulty} variant="meter" style={{ marginTop: Spacing.ms }} />

      <View
        style={[
          styles.listCardFooter,
          { borderTopColor: colors.borderLight },
        ]}
      >
        <Text style={[Typography.caption, { color: colors.textSecondary }]}>
          {item.routes.length} rute · {item.basecamps.length} basecamp
        </Text>
        <TouchableOpacity
          onPress={() => {
            setViewMode('map');
            handleSelectMountain(item);
          }}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 6 }}
          style={styles.pinLink}
          accessibilityRole="button"
          accessibilityLabel={`Tampilkan ${item.name} di peta`}
        >
          <Icon name="map-marker-outline" size={15} color={colors.primary} />
          <Text style={[Typography.buttonSmall, { color: colors.primary }]}>
            Di peta
          </Text>
        </TouchableOpacity>
      </View>
    </Card>
  );

  const layerHiddenCount =
    (showMountainsLayer ? 0 : 1) + (showBasecampsLayer ? 0 : 1);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {viewMode === 'map' ? (
        <View style={styles.mapStage}>
          <MapViewComponent
            centerCoordinate={camera.center}
            zoomLevel={camera.zoom}
            style={StyleSheet.absoluteFill}
            markers={markers}
            onMarkerPress={handleMarkerPress}
            showUserLocation
            showBreadcrumb={false}
          />

          {/* Floating Search + Mode Toggle + Regions */}
          <View
            style={[
              styles.topOverlay,
              { top: insets.top + Spacing.ms },
            ]}
          >
            <View style={styles.searchRow}>
              <SearchBar
                value={search}
                onChangeText={setSearch}
                placeholder="Cari gunung, basecamp, jalur..."
                elevated
                style={styles.searchFlex}
              />
              <TouchableOpacity
                style={[
                  styles.modeBtn,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.borderStrong,
                  },
                  Shadows.md,
                ]}
                activeOpacity={0.8}
                onPress={() => setViewMode('list')}
                accessibilityRole="button"
                accessibilityLabel="Ubah ke tampilan daftar"
              >
                <Icon
                  name="format-list-bulleted"
                  size={20}
                  color={colors.text}
                />
                <Text style={[Typography.buttonSmall, { color: colors.text }]}>
                  Daftar
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {MOUNTAIN_REGIONS.map((region) => (
                <Chip
                  key={region}
                  label={region}
                  active={selectedRegion === region}
                  elevated
                  onPress={() => setSelectedRegion(region)}
                />
              ))}
            </ScrollView>

            {filteredMountains.length === 0 ? (
              <View
                style={[
                  styles.noMatchBar,
                  {
                    backgroundColor: colors.surfaceElevated,
                    borderColor: colors.border,
                  },
                  Shadows.md,
                ]}
              >
                <Text style={[Typography.caption, { color: colors.text, flex: 1 }]}>
                  Tidak ada gunung cocok dengan filter saat ini.
                </Text>
                <TouchableOpacity
                  onPress={clearFilters}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 6 }}
                >
                  <Text style={[Typography.buttonSmall, { color: colors.primary }]}>
                    Reset
                  </Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>

          {/* Bottom-left source tag */}
          {!selectedMountain ? (
            <View
              style={[
                styles.sourcePill,
                {
                  backgroundColor: colors.surfaceElevated,
                  borderColor: colors.border,
                },
                Shadows.sm,
              ]}
            >
              <Text style={[Typography.monoSm, { color: colors.textSecondary }]}>
                {filteredMountains.length} gunung ·{' '}
                {source === 'api' ? 'OSM + server' : 'OSM + katalog lokal'}
              </Text>
            </View>
          ) : null}

          {/* Floating Map Controls (shifted/hidden when detail card open) */}
          {!selectedMountain ? (
            <>
              <View style={styles.mapControls}>
                <TouchableOpacity
                  style={[
                    styles.controlBtn,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.borderStrong,
                    },
                    Shadows.md,
                  ]}
                  activeOpacity={0.8}
                  onPress={() => setShowLayerSheet(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Pengaturan layer peta"
                >
                  <Icon name="layers-outline" size={22} color={colors.text} />
                  {layerHiddenCount > 0 ? (
                    <View
                      style={[
                        styles.controlDot,
                        { backgroundColor: colors.accent },
                      ]}
                    />
                  ) : null}
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.controlBtn,
                    {
                      backgroundColor: colors.surfaceElevated,
                      borderColor: colors.borderStrong,
                    },
                    Shadows.md,
                  ]}
                  activeOpacity={0.8}
                  onPress={handleResetView}
                  accessibilityRole="button"
                  accessibilityLabel="Pusatkan ulang peta"
                >
                  <Icon name="crosshairs-gps" size={21} color={colors.text} />
                </TouchableOpacity>
              </View>

              <SOSButton
                variant="floating"
                style={styles.mapSos}
                onPress={() => navigation.navigate('Emergency')}
              />
            </>
          ) : null}

          {/* Anchored Mountain Summary Sheet */}
          {selectedMountain ? (
            <View
              style={[
                styles.sheet,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
                Shadows.lg,
              ]}
            >
              <View style={styles.sheetHeader}>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    style={[Typography.h3, { color: colors.text }]}
                    numberOfLines={1}
                  >
                    {selectedMountain.name}
                  </Text>
                  <Text
                    style={[
                      Typography.caption,
                      { color: colors.textSecondary, marginTop: 2 },
                    ]}
                  >
                    {selectedMountain.region} ·{' '}
                    {formatCoords(selectedMountain.lat, selectedMountain.lng)}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setSelectedMountain(null)}
                  style={[styles.closeBtn, { backgroundColor: colors.muted }]}
                  accessibilityRole="button"
                  accessibilityLabel="Tutup ringkasan gunung"
                >
                  <Icon name="close" size={20} color={colors.text} />
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.sheetScroll}
                contentContainerStyle={styles.sheetBody}
                showsVerticalScrollIndicator={false}
              >
                <View
                  style={[
                    styles.sheetMetrics,
                    { borderColor: colors.borderLight },
                  ]}
                >
                  <View style={styles.sheetMetricItem}>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      Ketinggian
                    </Text>
                    <Text style={[styles.sheetMetricVal, { color: colors.primary }]}>
                      {formatElevationMdpl(selectedMountain.elevation)}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.metricSep,
                      { backgroundColor: colors.borderLight },
                    ]}
                  />
                  <View style={styles.sheetMetricItem}>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      Rute
                    </Text>
                    <Text style={[styles.sheetMetricVal, { color: colors.text }]}>
                      {selectedMountain.routes.length} jalur
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.metricSep,
                      { backgroundColor: colors.borderLight },
                    ]}
                  />
                  <View style={styles.sheetMetricItem}>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      Basecamp
                    </Text>
                    <Text style={[styles.sheetMetricVal, { color: colors.text }]}>
                      {selectedMountain.basecamps.length} pos
                    </Text>
                  </View>
                </View>

                <DifficultyMeter
                  level={selectedMountain.difficulty}
                  variant="full"
                />

                {selectedMountain.basecamps.length > 0 ? (
                  <View style={styles.basecampList}>
                    <Text style={[Typography.label, { color: colors.text }]}>
                      Basecamp terdekat
                    </Text>
                    {selectedMountain.basecamps.map(renderBasecampRow)}
                  </View>
                ) : null}
              </ScrollView>

              <View
                style={[
                  styles.sheetActions,
                  { borderTopColor: colors.borderLight },
                ]}
              >
                <Button
                  title="Check-In"
                  variant="outline"
                  icon="map-marker-check-outline"
                  onPress={() =>
                    navigation.navigate('CheckInOut', {
                      mode: 'checkin',
                      mountainId: selectedMountain.id,
                      routeName: selectedMountain.routes[0]?.name,
                    })
                  }
                />
                <Button
                  title="Detail & Rute"
                  icon="routes"
                  onPress={() =>
                    navigation.navigate('MountainDetail', {
                      mountain: selectedMountain,
                    })
                  }
                  style={{ flex: 1 }}
                />
              </View>
            </View>
          ) : null}
        </View>
      ) : (
        <View style={styles.listStage}>
          <View
            style={[
              styles.listHeader,
              {
                paddingTop: insets.top + Spacing.ms,
                backgroundColor: colors.surface,
                borderBottomColor: colors.borderLight,
              },
            ]}
          >
            <View style={styles.listHeaderTop}>
              <View>
                <Text style={[Typography.h3, { color: colors.text }]}>
                  Peta & Direktori
                </Text>
                <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                  {filteredMountains.length} gunung ·{' '}
                  {source === 'api' ? 'Data server' : 'Katalog lokal'}
                </Text>
              </View>
              <Button
                title="Peta"
                icon="map-outline"
                variant="outline"
                size="sm"
                onPress={() => setViewMode('map')}
              />
            </View>
            <SearchBar
              value={search}
              onChangeText={setSearch}
              placeholder="Cari gunung, basecamp, jalur..."
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chipRow}
            >
              {MOUNTAIN_REGIONS.map((region) => (
                <Chip
                  key={region}
                  label={region}
                  active={selectedRegion === region}
                  onPress={() => setSelectedRegion(region)}
                />
              ))}
            </ScrollView>
          </View>

          <FlatList
            key={`cols-${numColumns}`}
            data={filteredMountains}
            keyExtractor={(item) => item.id}
            numColumns={numColumns}
            renderItem={renderListItem}
            contentContainerStyle={styles.listContent}
            columnWrapperStyle={numColumns > 1 ? styles.columnWrap : undefined}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <EmptyState
                icon="map-search-outline"
                title="Gunung tidak ditemukan"
                message="Ubah kata kunci pencarian atau pilih wilayah lain."
                actionLabel="Reset filter"
                onAction={clearFilters}
              />
            }
          />
        </View>
      )}

      {/* Layer Controls & Legend Sheet */}
      <BottomSheetModal
        visible={showLayerSheet}
        onClose={() => setShowLayerSheet(false)}
        title="Layer & legenda peta"
        subtitle="Atur penanda yang ditampilkan di peta OpenStreetMap"
      >
        <View style={styles.layerList}>
          <View
            style={[
              styles.layerRow,
              { borderBottomColor: colors.borderLight },
            ]}
          >
            <View
              style={[
                styles.layerIconBox,
                { backgroundColor: colors.secondaryFaded },
              ]}
            >
              <Icon name="terrain" size={20} color={colors.secondary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[Typography.subtitle2, { color: colors.text }]}>
                Penanda gunung
              </Text>
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                Warna pin mengikuti tingkat kesulitan (1-10)
              </Text>
            </View>
            <Switch
              value={showMountainsLayer}
              onValueChange={setShowMountainsLayer}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Tampilkan penanda gunung"
            />
          </View>

          <View style={styles.layerRow}>
            <View
              style={[
                styles.layerIconBox,
                { backgroundColor: colors.primaryFaded },
              ]}
            >
              <Icon name="tent" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[Typography.subtitle2, { color: colors.text }]}>
                Pos basecamp
              </Text>
              <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                Titik awal jalur dan fasilitas dasar
              </Text>
            </View>
            <Switch
              value={showBasecampsLayer}
              onValueChange={setShowBasecampsLayer}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Tampilkan pos basecamp"
            />
          </View>
        </View>

        <View
          style={[
            styles.legendBox,
            { backgroundColor: colors.muted, borderColor: colors.borderLight },
          ]}
        >
          <Text style={[Typography.label, { color: colors.text, marginBottom: Spacing.sm }]}>
            Legenda warna kesulitan
          </Text>
          <View style={styles.legendGrid}>
            {[
              { level: 2, range: '1-3' },
              { level: 5, range: '4-6' },
              { level: 7, range: '7-8' },
              { level: 9, range: '9-10' },
            ].map((item) => {
              const st = getDifficultyStyle(item.level, colors);
              return (
                <View key={item.range} style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: st.bar }]} />
                  <Text style={[Typography.caption, { color: colors.text }]}>
                    {st.label} ({item.range})
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      </BottomSheetModal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  mapStage: { flex: 1, position: 'relative' },
  topOverlay: {
    position: 'absolute',
    left: Spacing.screenPadding,
    right: Spacing.screenPadding,
    gap: Spacing.sm,
    zIndex: 20,
  },
  searchRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
  },
  searchFlex: {
    flex: 1,
  },
  modeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 46,
    paddingHorizontal: Spacing.ms,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    gap: 6,
  },
  chipRow: {
    gap: Spacing.sm,
    paddingRight: Spacing.sm,
    paddingVertical: 2,
  },
  noMatchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.ms,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    gap: Spacing.sm,
  },
  sourcePill: {
    position: 'absolute',
    bottom: Spacing.md,
    left: Spacing.screenPadding,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
    zIndex: 10,
  },
  mapControls: {
    position: 'absolute',
    right: Spacing.md + 4,
    bottom: Spacing.md + 74,
    gap: Spacing.sm,
    zIndex: 20,
  },
  controlBtn: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  controlDot: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  mapSos: {
    bottom: Spacing.md,
    right: Spacing.md,
  },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: BorderRadius.lg,
    borderTopRightRadius: BorderRadius.lg,
    borderTopWidth: 1,
    borderLeftWidth: 1,
    borderRightWidth: 1,
    maxHeight: '60%',
    zIndex: 30,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    gap: Spacing.sm,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetScroll: {
    flexGrow: 0,
  },
  sheetBody: {
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: Spacing.md,
    gap: Spacing.md,
  },
  sheetMetrics: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    gap: Spacing.sm,
  },
  sheetMetricItem: {
    flex: 1,
  },
  sheetMetricVal: {
    ...FontStyle.bold,
    fontSize: 14,
    lineHeight: 19,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  metricSep: {
    width: 1,
    height: 26,
  },
  basecampList: {
    gap: Spacing.sm,
  },
  basecampCard: {
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    overflow: 'hidden',
  },
  basecampHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.ms,
    gap: Spacing.sm,
    minHeight: 54,
  },
  basecampIcon: {
    width: 34,
    height: 34,
    borderRadius: BorderRadius.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  basecampTitleWrap: {
    flex: 1,
    minWidth: 0,
  },
  basecampDetail: {
    padding: Spacing.ms,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    gap: Spacing.sm,
  },
  facilityWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  facilityTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.xs,
    borderWidth: 1,
  },
  sheetActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
    padding: Spacing.screenPadding,
    paddingTop: Spacing.ms,
    borderTopWidth: 1,
  },
  listStage: { flex: 1 },
  listHeader: {
    paddingHorizontal: Spacing.screenPadding,
    paddingBottom: Spacing.ms,
    borderBottomWidth: 1,
    gap: Spacing.ms,
  },
  listHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  listContent: {
    padding: Spacing.screenPadding,
    paddingBottom: Spacing.xxl,
    gap: Spacing.ms,
  },
  columnWrap: {
    gap: Spacing.ms,
  },
  listCard: {
    flex: 1,
  },
  listCardGrid: {
    maxWidth: '50%',
  },
  listCardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  listElevBox: {
    alignItems: 'flex-end',
  },
  listCardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.ms,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
  },
  pinLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
  },
  layerList: {
    marginBottom: Spacing.md,
  },
  layerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.ms,
    paddingVertical: Spacing.ms,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  layerIconBox: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legendBox: {
    padding: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
  },
  legendGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.ms,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: '46%',
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
});

export default MapsScreen;
