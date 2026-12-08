import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import MapView, {
  Marker,
  PROVIDER_GOOGLE,
  type Camera,
  type MapType,
  type Region,
} from "react-native-maps";
import { gradientColors } from "@/components/ui/GradientSurface";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius } from "@/constants/theme";

type Props = {
  latitude: number;
  longitude: number;
  title: string;
  description?: string;
  addressLine?: string;
};

type ViewMode = "3d" | "standard" | "satellite" | "terrain" | "hybrid";

const CLINIC_ZOOM = 19;
const CLINIC_DELTA = 0.0028;
const BUILDING_PITCH = 58;
const BUILDING_HEADING = 25;

const VIEW_MODES: { id: ViewMode; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: "3d", label: "3D", icon: "cube-outline" },
  { id: "standard", label: "Map", icon: "map-outline" },
  { id: "satellite", label: "Satellite", icon: "planet-outline" },
  { id: "terrain", label: "Terrain", icon: "trail-sign-outline" },
  { id: "hybrid", label: "Hybrid", icon: "layers-outline" },
];

function buildClinicCamera(latitude: number, longitude: number, mode: ViewMode): Camera {
  const is3d = mode === "3d";
  return {
    center: { latitude, longitude },
    pitch: is3d ? BUILDING_PITCH : 0,
    heading: is3d ? BUILDING_HEADING : 0,
    zoom: CLINIC_ZOOM,
    altitude: is3d ? 220 : 450,
  };
}

function resolveMapType(mode: ViewMode): MapType {
  switch (mode) {
    case "3d":
      return Platform.OS === "ios" ? "hybridFlyover" : "hybrid";
    case "satellite":
      return "satellite";
    case "terrain":
      return Platform.OS === "android" ? "terrain" : "terrain";
    case "hybrid":
      return "hybrid";
    default:
      return "standard";
  }
}

export function ClinicMap({
  latitude,
  longitude,
  title,
  description,
  addressLine,
}: Props) {
  const { colors, isDark } = useTheme();
  const mapRef = useRef<MapView>(null);
  const [ready, setReady] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("3d");

  const clinicRegion: Region = {
    latitude,
    longitude,
    latitudeDelta: CLINIC_DELTA,
    longitudeDelta: CLINIC_DELTA,
  };

  const focusClinic = useCallback(
    (mode: ViewMode = viewMode, animated = true) => {
      const camera = buildClinicCamera(latitude, longitude, mode);
      if (animated) {
        mapRef.current?.animateCamera(camera, { duration: 350 });
      } else {
        mapRef.current?.setCamera(camera);
      }
    },
    [latitude, longitude, viewMode],
  );

  useEffect(() => {
    if (ready) {
      focusClinic(viewMode, true);
    }
  }, [viewMode, ready, focusClinic]);

  const handleMapReady = () => {
    setReady(true);
    focusClinic("3d", false);
  };

  const changeViewMode = (mode: ViewMode) => {
    setViewMode(mode);
  };

  const adjustZoom = async (direction: "in" | "out") => {
    try {
      const camera = await mapRef.current?.getCamera();
      if (!camera) return;

      if (Platform.OS === "android" && camera.zoom != null) {
        const next = direction === "in" ? camera.zoom + 1 : camera.zoom - 1;
        mapRef.current?.animateCamera({ zoom: Math.min(21, Math.max(14, next)) }, { duration: 220 });
        return;
      }

      const altitude = camera.altitude ?? 450;
      const nextAltitude = direction === "in" ? altitude * 0.62 : altitude * 1.55;
      mapRef.current?.animateCamera(
        { altitude: Math.min(2500, Math.max(120, nextAltitude)) },
        { duration: 220 },
      );
    } catch {
      const factor = direction === "in" ? 0.65 : 1.5;
      mapRef.current?.animateToRegion(
        {
          ...clinicRegion,
          latitudeDelta: clinicRegion.latitudeDelta * factor,
          longitudeDelta: clinicRegion.longitudeDelta * factor,
        },
        220,
      );
    }
  };

  const mutedGradient = gradientColors("muted", colors);
  const cardGradient = gradientColors("card", colors);

  return (
    <LinearGradient
      colors={mutedGradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.wrap, { borderColor: colors.borderLight }]}
    >
      {!ready && (
        <LinearGradient
          colors={mutedGradient}
          style={styles.loading}
        >
          <ActivityIndicator color={colors.teal} />
        </LinearGradient>
      )}

      <MapView
        ref={mapRef}
        style={styles.map}
        provider={Platform.OS === "android" ? PROVIDER_GOOGLE : undefined}
        initialCamera={buildClinicCamera(latitude, longitude, "3d")}
        onMapReady={handleMapReady}
        mapType={resolveMapType(viewMode)}
        showsUserLocation
        showsMyLocationButton={false}
        showsCompass
        showsBuildings
        pitchEnabled
        rotateEnabled
        zoomEnabled
        scrollEnabled
        toolbarEnabled={false}
        userInterfaceStyle={isDark ? "dark" : "light"}
      >
        <Marker
          coordinate={{ latitude, longitude }}
          title={title}
          description={description}
          anchor={{ x: 0.5, y: 1 }}
          tracksViewChanges={false}
        >
          <View style={styles.markerWrap}>
            <View style={[styles.markerBubble, { borderColor: colors.teal, backgroundColor: "#fff" }]}>
              <Image
                source={require("@/assets/dashboard-hero.png")}
                style={styles.markerImage}
                resizeMode="cover"
              />
            </View>
            <View style={[styles.markerTail, { backgroundColor: colors.teal }]} />
          </View>
        </Marker>
      </MapView>

      <View style={styles.modeRow}>
        {VIEW_MODES.map((mode) => {
          const active = viewMode === mode.id;
          return (
            <Pressable
              key={mode.id}
              onPress={() => changeViewMode(mode.id)}
              style={({ pressed }) => [pressed && { opacity: 0.9 }]}
            >
              {active ? (
                <View
                  style={[
                    styles.modeChip,
                    { backgroundColor: colors.teal, borderColor: colors.teal },
                  ]}
                >
                  <Ionicons name={mode.icon} size={13} color="#fff" />
                  <Text style={[styles.modeLabel, { color: "#fff" }]}>{mode.label}</Text>
                </View>
              ) : (
                <LinearGradient
                  colors={cardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={[styles.modeChip, { borderColor: colors.borderLight }]}
                >
                  <Ionicons name={mode.icon} size={13} color={colors.teal} />
                  <Text style={[styles.modeLabel, { color: colors.navy }]}>{mode.label}</Text>
                </LinearGradient>
              )}
            </Pressable>
          );
        })}
      </View>

      <View style={styles.zoomCol}>
        <Pressable onPress={() => void adjustZoom("in")} accessibilityLabel="Zoom in">
          <LinearGradient
            colors={cardGradient}
            style={[styles.zoomBtn, { borderColor: colors.borderLight }]}
          >
            <Ionicons name="add" size={22} color={colors.navy} />
          </LinearGradient>
        </Pressable>
        <Pressable onPress={() => void adjustZoom("out")} accessibilityLabel="Zoom out">
          <LinearGradient
            colors={cardGradient}
            style={[styles.zoomBtn, { borderColor: colors.borderLight }]}
          >
            <Ionicons name="remove" size={22} color={colors.navy} />
          </LinearGradient>
        </Pressable>
        <Pressable onPress={() => focusClinic(viewMode, true)} accessibilityLabel="Recenter on clinic">
          <LinearGradient
            colors={cardGradient}
            style={[styles.zoomBtn, { borderColor: colors.borderLight }]}
          >
            <Ionicons name="locate" size={20} color={colors.teal} />
          </LinearGradient>
        </Pressable>
      </View>

      {addressLine ? (
        <LinearGradient
          colors={cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.addressChip, { borderColor: colors.borderLight }]}
        >
          <Text style={[styles.addressChipText, { color: colors.navy }]} numberOfLines={2}>
            {addressLine}
          </Text>
        </LinearGradient>
      ) : null}
    </LinearGradient>
  );
}

const MAP_INSET = 12;

const styles = StyleSheet.create({
  wrap: {
    height: 340,
    borderRadius: radius.xl,
    overflow: "hidden",
    borderWidth: 1,
  },
  map: { ...StyleSheet.absoluteFillObject },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },
  modeRow: {
    position: "absolute",
    top: MAP_INSET,
    left: MAP_INSET,
    right: MAP_INSET,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  modeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1,
    overflow: "hidden",
  },
  modeLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
  },
  zoomCol: {
    position: "absolute",
    right: MAP_INSET,
    top: 56,
    gap: 8,
  },
  zoomBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  markerWrap: {
    alignItems: "center",
  },
  markerBubble: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 3,
    overflow: "hidden",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 6,
    elevation: 6,
  },
  markerImage: {
    width: "100%",
    height: "100%",
  },
  markerTail: {
    width: 10,
    height: 10,
    borderRadius: 2,
    marginTop: -5,
    transform: [{ rotate: "45deg" }],
  },
  addressChip: {
    position: "absolute",
    left: MAP_INSET,
    right: 56,
    bottom: MAP_INSET,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  addressChipText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    lineHeight: 18,
    textAlign: "center",
  },
});
