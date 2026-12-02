import React, { useMemo, useCallback, useState } from "react";
import { View, Text, StyleSheet, ViewStyle } from "react-native";
import MapboxGL, {
  LineLayerStyle,
} from "@react-native-mapbox-gl/maps";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import { Colors, Typography, Spacing } from "../../config/theme";
import type { Location } from "../store/slices/emergencySlice";

// CartoDB free tiles don't need a Mapbox token. If token is needed later,
// set MAPBOX_TOKEN in env.ts. Empty token works with CartoDB.
MapboxGL.setAccessToken('');

// Pure OpenStreetMap raster tiles — no Mapbox token, no API key.
// ponytail: uses the public OSM tile server (fine for dev/demo). For production
// traffic, self-host tiles or use a paid OSM-based provider to respect
// https://operations.osmfoundation.org/policies/tiles
const OSM_STYLE = {
  version: 8,
  name: "OSM",
  sources: {
    osm: {
      type: "raster",
      tiles: [
        "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
        "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
        "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png",
      ],
      tileSize: 256,
      maxzoom: 19,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [{ id: "osm", type: "raster", source: "osm" }],
} as const;

// ── Types ─────────────────────────────────────────────────────────────────────
// Accept either a GeoJSON position tuple [lng, lat] or a {latitude, longitude}
// object so callers don't need to remember the lng/lat ordering.
export type Coordinate = [number, number] | { latitude: number; longitude: number };

const toGeoPosition = (coord: Coordinate): [number, number] =>
  Array.isArray(coord) ? coord : [coord.longitude, coord.latitude];

export interface MapMarker {
  id: string;
  coordinate: Coordinate; // [longitude, latitude] tuple or { latitude, longitude }
  title?: string;
  description?: string;
  type?: "mountain" | "danger" | "water" | "restpost" | "user" | "custom";
  icon?: string;
  color?: string;
  difficulty?: number; // 1-10 for mountains
  isSOS?: boolean;
  onPress?: () => void;
}

export interface DangerZone {
  id: string;
  coordinates: [number, number][];
  name: string;
  severity: "high" | "medium" | "low";
}

export interface OfflineRegion {
  bounds: [[number, number], [number, number]]; // [sw, ne]
  metadata: Record<string, any>;
}

export interface MapViewProps {
  style?: ViewStyle;
  centerCoordinate?: Coordinate; // [longitude, latitude] tuple or { latitude, longitude }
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
  centerCoordinate = [106.8275, -6.1754], // Default: Indonesia center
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
  const cameraRef = React.useRef<MapboxGL.Camera>(null);
  const [mapError, setMapError] = useState<string | null>(null);

  // Layer styles
  const breadcrumbLayerStyle: LineLayerStyle = useMemo(
    () => ({
      lineColor: Colors.breadcrumb,
      lineWidth: 3,
      lineOpacity: 0.8,
      lineCap: "round",
      lineJoin: "round",
    }),
    [],
  );

  const dangerZoneLayerStyle: LineLayerStyle = useMemo(
    () => ({
      lineColor: Colors.danger,
      lineWidth: 2,
      lineOpacity: 0.6,
      lineDashPattern: [2, 2],
    }),
    [],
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

  // Convert breadcrumb trail to GeoJSON feature collection
  const breadcrumbGeoJSON = useMemo(() => {
    if (!showBreadcrumb || breadcrumbTrail.length < 2) return null;

    return {
      type: "FeatureCollection" as const,
      features: [
        {
          type: "Feature" as const,
          properties: {},
          geometry: {
            type: "LineString" as const,
            coordinates: breadcrumbTrail.map((p) => [p.longitude, p.latitude]),
          },
        },
      ],
    };
  }, [showBreadcrumb, breadcrumbTrail]);

  // GPX track as a bold route line on top of the basemap
  const gpxGeoJSON = useMemo(() => {
    if (gpxTrack.length < 2) return null;
    return {
      type: "FeatureCollection" as const,
      features: [
        {
          type: "Feature" as const,
          properties: {},
          geometry: {
            type: "LineString" as const,
            coordinates: gpxTrack.map(toGeoPosition),
          },
        },
      ],
    };
  }, [gpxTrack]);

  // Convert danger zones to GeoJSON
  const dangerGeoJSON = useMemo(() => {
    if (dangerZones.length === 0) return null;

    return {
      type: "FeatureCollection" as const,
      features: dangerZones.map((zone) => ({
        type: "Feature" as const,
        properties: { id: zone.id, name: zone.name, severity: zone.severity },
        geometry: {
          type: "Polygon" as const,
          coordinates: [zone.coordinates],
        },
      })),
    };
  }, [dangerZones]);

  // Marker rendering helper
  const renderMarker = (marker: MapMarker) => {
    // Determine marker color based on type and difficulty
    let markerBg = marker.color;
    let markerBorder = Colors.surface;
    let markerInnerColor = Colors.surface;

    if (!markerBg) {
      if (marker.type === "mountain") {
        // Color-code by difficulty for mountains
        const diff = marker.difficulty ?? 5;
        if (diff <= 3) { markerBg = Colors.success; markerBorder = Colors.successLight; }
        else if (diff <= 6) { markerBg = Colors.warning; markerBorder = Colors.warningLight; }
        else if (diff <= 8) { markerBg = Colors.accent; markerBorder = Colors.accentLight; }
        else { markerBg = Colors.danger; markerBorder = Colors.dangerLight; }
        markerInnerColor = Colors.surface;
      } else if (marker.type === "danger") {
        markerBg = Colors.danger;
        markerBorder = Colors.dangerLight;
        markerInnerColor = Colors.surface;
      } else if (marker.type === "water") {
        markerBg = Colors.waterSource;
        markerBorder = Colors.infoLight;
        markerInnerColor = Colors.surface;
      } else if (marker.type === "restpost") {
        markerBg = Colors.restPost;
        markerBorder = '#A1887F';
        markerInnerColor = Colors.surface;
      } else if (marker.type === "user") {
        markerBg = Colors.primary;
        markerBorder = Colors.primaryLight;
        markerInnerColor = Colors.surface;
      } else {
        markerBg = Colors.accent;
        markerBorder = Colors.accentLight;
        markerInnerColor = Colors.surface;
      }
    }

    const isSOS = marker.isSOS === true;

    return (
      // @ts-ignore - PointAnnotation children work at runtime for custom icons
      <MapboxGL.PointAnnotation
        key={marker.id}
        id={marker.id}
        coordinate={toGeoPosition(marker.coordinate)}
        title={marker.title}
        onSelected={() => onMarkerPress?.(marker.id)}
      >
        <View style={[styles.marker, { backgroundColor: markerBg, borderColor: markerBorder }]}>
          <View style={[styles.markerInner, { backgroundColor: markerInnerColor }]} />
          {isSOS && <View style={styles.sosPulse} />}
        </View>
      </MapboxGL.PointAnnotation>
    );
  };

  return (
    <View style={[styles.container, style]}>
      {mapError ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Peta tidak tersedia</Text>
          <Text style={styles.errorSub}>{mapError}</Text>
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
        {/* Camera */}
        <MapboxGL.Camera
          ref={cameraRef}
          centerCoordinate={toGeoPosition(centerCoordinate)}
          zoomLevel={zoomLevel}
          animationMode="flyTo"
          animationDuration={300}
        />

        {/* User Location */}
        {showUserLocation && (
          <MapboxGL.UserLocation
            onUpdate={handleUserLocationUpdate}
            renderMode="native"
            visible={true}
            showsUserHeadingIndicator={true}
          />
        )}

        {/* Markers */}
        {markers.map(renderMarker)}

        {/* Breadcrumb Trail */}
        {breadcrumbGeoJSON && (
          <MapboxGL.ShapeSource
            id="breadcrumb-source"
            shape={breadcrumbGeoJSON}
          >
            <MapboxGL.LineLayer
              id="breadcrumb-layer"
              style={breadcrumbLayerStyle}
            />
          </MapboxGL.ShapeSource>
        )}

        {/* GPX track */}
        {gpxGeoJSON && (
          <MapboxGL.ShapeSource id="gpx-source" shape={gpxGeoJSON}>
            <MapboxGL.LineLayer
              id="gpx-layer"
              style={{
                lineColor: Colors.primary,
                lineWidth: 4,
                lineOpacity: 0.9,
                lineCap: "round",
                lineJoin: "round",
              }}
            />
          </MapboxGL.ShapeSource>
        )}

        {/* Danger Zones */}
        {dangerGeoJSON && (
          <MapboxGL.ShapeSource id="danger-source" shape={dangerGeoJSON}>
            <MapboxGL.LineLayer
              id="danger-layer"
              style={dangerZoneLayerStyle}
            />
            <MapboxGL.FillLayer
              id="danger-fill"
              style={{ fillColor: Colors.danger, fillOpacity: 0.1 }}
            />
          </MapboxGL.ShapeSource>
        )}

        {/* Offline Region */}
        {offlineRegion && (
          <MapboxGL.Images
            images={{
              "offline-bounds": { uri: "" },
            }}
          />
        )}

        {/* Children (Weather overlay, etc.) */}
        {children}
      </MapboxGL.MapView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
  },
  map: {
    flex: 1,
  },
  marker: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: Colors.surface,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  markerInner: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#FFFFFF",
  },
  sosPulse: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.danger,
    opacity: 0.5,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: Colors.borderLight,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },
  errorText: {
    ...Typography.subtitle1,
    color: Colors.text,
    fontWeight: '700',
    marginBottom: 4,
  },
  errorSub: {
    ...Typography.caption,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});

export default MapView;