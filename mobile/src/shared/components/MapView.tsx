import React, { useMemo, useCallback, useState } from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import MapboxGL, { LineLayerStyle } from '@react-native-mapbox-gl/maps';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useTheme } from '../../config/ThemeContext';
import {
  BorderRadius,
  getDifficultyStyle,
  Shadows,
  Spacing,
  Typography,
} from '../../config/theme';
import type { Location } from '../store/slices/emergencySlice';

MapboxGL.setAccessToken('');

const OSM_STYLE = {
  version: 8,
  name: 'OSM',
  sources: {
    osm: {
      type: 'raster',
      tiles: [
        'https://a.tile.openstreetmap.org/{z}/{x}/{y}.png',
        'https://b.tile.openstreetmap.org/{z}/{x}/{y}.png',
        'https://c.tile.openstreetmap.org/{z}/{x}/{y}.png',
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© OpenStreetMap contributors',
    },
  },
  layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
} as const;

export type Coordinate = [number, number] | { latitude: number; longitude: number };

const toGeoPosition = (coord: Coordinate): [number, number] =>
  Array.isArray(coord) ? coord : [coord.longitude, coord.latitude];

export interface MapMarker {
  id: string;
  coordinate: Coordinate;
  title?: string;
  description?: string;
  type?: 'mountain' | 'danger' | 'water' | 'restpost' | 'user' | 'custom';
  icon?: string;
  color?: string;
  difficulty?: number;
  isSOS?: boolean;
  onPress?: () => void;
}

export interface DangerZone {
  id: string;
  coordinates: [number, number][];
  name: string;
  severity: 'high' | 'medium' | 'low';
}

export interface OfflineRegion {
  bounds: [[number, number], [number, number]];
  metadata: Record<string, any>;
}

export interface MapViewProps {
  style?: StyleProp<ViewStyle>;
  centerCoordinate?: Coordinate;
  zoomLevel?: number;
  showUserLocation?: boolean;
  showBreadcrumb?: boolean;
  breadcrumbTrail?: Location[];
  gpxTrack?: Coordinate[];
  offlineRegion?: OfflineRegion | null;
  markers?: MapMarker[];
  dangerZones?: DangerZone[];
  onLongPress?: (coordinate: [number, number]) => void;
  onMarkerPress?: (markerId: string) => void;
  onUserLocationUpdate?: (location: Location) => void;
  children?: React.ReactNode;
}

const MapView: React.FC<MapViewProps> = ({
  style,
  centerCoordinate = [110.5, -7.2],
  zoomLevel = 5,
  showUserLocation = false,
  showBreadcrumb = false,
  breadcrumbTrail = [],
  gpxTrack = [],
  offlineRegion = null,
  markers = [],
  dangerZones = [],
  onLongPress,
  onMarkerPress,
  onUserLocationUpdate,
  children,
}) => {
  const { colors } = useTheme();
  const cameraRef = React.useRef<MapboxGL.Camera>(null);
  const [mapError] = useState<string | null>(null);

  const breadcrumbLayerStyle: LineLayerStyle = useMemo(
    () => ({
      lineColor: colors.breadcrumb,
      lineWidth: 3.5,
      lineOpacity: 0.9,
      lineCap: 'round',
      lineJoin: 'round',
    }),
    [colors.breadcrumb],
  );

  const dangerZoneLayerStyle: LineLayerStyle = useMemo(
    () => ({
      lineColor: colors.danger,
      lineWidth: 2,
      lineOpacity: 0.7,
      lineDashPattern: [2, 2],
    }),
    [colors.danger],
  );

  const handleLongPress = useCallback(
    (event: any) => {
      const { geometry } = event;
      if (geometry?.coordinates && onLongPress) {
        onLongPress(geometry.coordinates as [number, number]);
      }
    },
    [onLongPress],
  );

  const handleUserLocationUpdate = useCallback(
    (location: any) => {
      if (onUserLocationUpdate && location.coords) {
        onUserLocationUpdate({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          altitude: location.coords.altitude,
          accuracy: location.coords.accuracy,
          timestamp: location.timestamp,
          speed: location.coords.speed,
          heading: location.coords.heading,
        });
      }
    },
    [onUserLocationUpdate],
  );

  const breadcrumbGeoJSON = useMemo(() => {
    if (!showBreadcrumb || breadcrumbTrail.length < 2) return null;
    return {
      type: 'FeatureCollection' as const,
      features: [
        {
          type: 'Feature' as const,
          properties: {},
          geometry: {
            type: 'LineString' as const,
            coordinates: breadcrumbTrail.map((p) => [p.longitude, p.latitude]),
          },
        },
      ],
    };
  }, [showBreadcrumb, breadcrumbTrail]);

  const gpxGeoJSON = useMemo(() => {
    if (gpxTrack.length < 2) return null;
    return {
      type: 'FeatureCollection' as const,
      features: [
        {
          type: 'Feature' as const,
          properties: {},
          geometry: {
            type: 'LineString' as const,
            coordinates: gpxTrack.map(toGeoPosition),
          },
        },
      ],
    };
  }, [gpxTrack]);

  const dangerGeoJSON = useMemo(() => {
    if (dangerZones.length === 0) return null;
    return {
      type: 'FeatureCollection' as const,
      features: dangerZones.map((zone) => ({
        type: 'Feature' as const,
        properties: { id: zone.id, name: zone.name, severity: zone.severity },
        geometry: {
          type: 'Polygon' as const,
          coordinates: [zone.coordinates],
        },
      })),
    };
  }, [dangerZones]);

  const renderMarker = (marker: MapMarker) => {
    const isSOS = marker.isSOS === true;
    const isBasecamp = marker.type === 'restpost';

    let bg = marker.color;
    let iconName = marker.icon ?? 'terrain';

    if (!bg) {
      if (isSOS || marker.type === 'danger') {
        bg = colors.sos;
        iconName = isSOS ? 'alarm-light' : 'alert-octagon';
      } else if (marker.type === 'mountain') {
        bg = getDifficultyStyle(marker.difficulty ?? 5, colors).bar;
        iconName = 'terrain';
      } else if (isBasecamp) {
        bg = colors.primaryBrand;
        iconName = 'tent';
      } else if (marker.type === 'water') {
        bg = colors.waterSource;
        iconName = 'water';
      } else {
        bg = colors.primary;
        iconName = 'map-marker';
      }
    }

    return (
      // @ts-ignore - PointAnnotation children render custom marker views in MapboxGL 8
      <MapboxGL.PointAnnotation
        key={marker.id}
        id={marker.id}
        coordinate={toGeoPosition(marker.coordinate)}
        title={marker.title}
        onSelected={() => {
          marker.onPress?.();
          onMarkerPress?.(marker.id);
        }}
      >
        <View
          style={[
            isBasecamp ? styles.basecampMarker : styles.mountainMarker,
            { backgroundColor: bg, borderColor: '#FFFFFF' },
            isSOS && styles.sosMarker,
            Shadows.sm,
          ]}
        >
          <Icon name={iconName} size={isBasecamp ? 13 : 16} color="#FFFFFF" />
        </View>
      </MapboxGL.PointAnnotation>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.muted }, style]}>
      {mapError ? (
        <View style={[styles.errorContainer, { backgroundColor: colors.muted }]}>
          <Icon name="map-outline" size={28} color={colors.textSecondary} />
          <Text style={[Typography.subtitle1, { color: colors.text, marginTop: Spacing.sm }]}>
            Peta tidak tersedia
          </Text>
          <Text style={[Typography.caption, { color: colors.textSecondary, textAlign: 'center', marginTop: 4 }]}>
            {mapError}
          </Text>
        </View>
      ) : (
        <MapboxGL.MapView
          style={styles.map}
          styleJSON={JSON.stringify(OSM_STYLE)}
          logoEnabled={false}
          compassEnabled={true}
          attributionEnabled={false}
          onLongPress={handleLongPress}
        >
          <MapboxGL.Camera
            ref={cameraRef}
            centerCoordinate={toGeoPosition(centerCoordinate)}
            zoomLevel={zoomLevel}
            animationMode="flyTo"
            animationDuration={320}
          />

          {showUserLocation ? (
            <MapboxGL.UserLocation
              onUpdate={handleUserLocationUpdate}
              renderMode="native"
              visible={true}
              showsUserHeadingIndicator={true}
            />
          ) : null}

          {markers.map(renderMarker)}

          {breadcrumbGeoJSON ? (
            <MapboxGL.ShapeSource id="breadcrumb-source" shape={breadcrumbGeoJSON}>
              <MapboxGL.LineLayer id="breadcrumb-layer" style={breadcrumbLayerStyle} />
            </MapboxGL.ShapeSource>
          ) : null}

          {gpxGeoJSON ? (
            <MapboxGL.ShapeSource id="gpx-source" shape={gpxGeoJSON}>
              <MapboxGL.LineLayer
                id="gpx-layer"
                style={{
                  lineColor: colors.trail,
                  lineWidth: 4,
                  lineOpacity: 0.9,
                  lineCap: 'round',
                  lineJoin: 'round',
                }}
              />
            </MapboxGL.ShapeSource>
          ) : null}

          {dangerGeoJSON ? (
            <MapboxGL.ShapeSource id="danger-source" shape={dangerGeoJSON}>
              <MapboxGL.LineLayer id="danger-layer" style={dangerZoneLayerStyle} />
              <MapboxGL.FillLayer
                id="danger-fill"
                style={{ fillColor: colors.danger, fillOpacity: 0.14 }}
              />
            </MapboxGL.ShapeSource>
          ) : null}

          {offlineRegion ? (
            <MapboxGL.Images images={{ 'offline-bounds': { uri: '' } }} />
          ) : null}

          {children}
        </MapboxGL.MapView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
  },
  map: {
    flex: 1,
  },
  mountainMarker: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  basecampMarker: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.xs,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
  },
  sosMarker: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2.5,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.lg,
  },
});

export default MapView;
