import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { BottomTabBarProps } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { DetoxCenterTab } from "@/components/navigation/DetoxCenterTab";
import { useTheme } from "@/hooks/useTheme";
import { MOBILE_FEATURES } from "@/lib/feature-flags";
import { fonts, radius } from "@/constants/theme";

const BAR_RADIUS = radius.xxl + 10;

type TabConfig = {
  routeName: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconFocused: keyof typeof Ionicons.glyphMap;
  center?: boolean;
};

const TABS: TabConfig[] = [
  { routeName: "index", label: "Home", icon: "home-outline", iconFocused: "home" },
  // Booking tab hidden — re-enable when MOBILE_FEATURES.booking is true
  ...(MOBILE_FEATURES.booking
    ? [{ routeName: "book", label: "Book", icon: "calendar-outline" as const, iconFocused: "calendar" as const }]
    : []),
  {
    routeName: "history",
    label: "History",
    icon: "time-outline",
    iconFocused: "time",
  },
  {
    routeName: "challenge",
    label: "Detox",
    icon: "leaf-outline",
    iconFocused: "leaf",
    center: true,
  },
  { routeName: "chat", label: "AI Coach", icon: "sparkles-outline", iconFocused: "sparkles" },
  { routeName: "settings", label: "Account", icon: "person-outline", iconFocused: "person" },
];

export function PremiumTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const { colors, isDark, shadows } = useTheme();
  const bottomPad = Math.max(insets.bottom, Platform.OS === "ios" ? 8 : 12);

  return (
    <View style={[styles.outer, { paddingBottom: bottomPad }]}>
      <View
        style={[styles.glow, { backgroundColor: `${colors.teal}22` }, shadows.glow]}
        pointerEvents="none"
      />

      <View
        style={[
          styles.barShell,
          shadows.elevated,
          { borderColor: colors.borderLight, borderRadius: BAR_RADIUS },
        ]}
      >
        <View style={[styles.barBg, { borderRadius: BAR_RADIUS }]}>
          <BlurView
            intensity={Platform.OS === "ios" ? 78 : 100}
            tint={isDark ? "dark" : "light"}
            style={StyleSheet.absoluteFill}
          />
          <LinearGradient
            colors={
              isDark
                ? ["rgba(30,41,59,0.96)", "rgba(15,23,42,0.92)"]
                : colors.surfaceGradient
            }
            style={StyleSheet.absoluteFill}
          />
        </View>
        <View style={[styles.topLine, { backgroundColor: colors.teal }]} />

        <View style={styles.row}>
          {TABS.map((config) => {
            const index = state.routes.findIndex((r) => r.name === config.routeName);
            if (index === -1) return null;

            const route = state.routes[index];
            const focused = state.index === index;
            const onPress = () => {
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                navigation.navigate(route.name);
              }
            };

            if (config.center) {
              return (
                <DetoxCenterTab
                  key={route.key}
                  focused={focused}
                  icon={config.icon}
                  iconFocused={config.iconFocused}
                  label={config.label}
                  colors={colors}
                  shadows={shadows}
                  onPress={onPress}
                />
              );
            }

            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                style={styles.tab}
                accessibilityRole="button"
                accessibilityLabel={`${config.label} tab`}
                accessibilityState={{ selected: focused }}
              >
                {focused ? (
                  <LinearGradient
                    colors={[`${colors.teal}30`, `${colors.tealLight}14`]}
                    style={styles.activePill}
                  >
                    <Ionicons name={config.iconFocused} size={22} color={colors.teal} />
                  </LinearGradient>
                ) : (
                  <View style={styles.iconIdle}>
                    <Ionicons name={config.icon} size={21} color={colors.skyMuted} />
                  </View>
                )}
                <Text
                  style={[
                    styles.label,
                    { color: colors.skyMuted },
                    focused && { color: colors.teal, fontFamily: fonts.bodyBold },
                  ]}
                  numberOfLines={1}
                >
                  {config.label}
                </Text>
                {focused && (
                  <View style={[styles.activeDot, { backgroundColor: colors.teal }]} />
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

const BAR_HEIGHT = 64;

const styles = StyleSheet.create({
  outer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
  },
  glow: {
    position: "absolute",
    left: 26,
    right: 26,
    bottom: 10,
    height: BAR_HEIGHT + 20,
    borderRadius: BAR_RADIUS + 4,
  },
  barShell: {
    borderWidth: 1,
    minHeight: BAR_HEIGHT,
    overflow: "visible",
  },
  barBg: {
    ...StyleSheet.absoluteFillObject,
    overflow: "hidden",
  },
  topLine: {
    position: "absolute",
    top: 0,
    left: 28,
    right: 28,
    height: 2,
    borderRadius: radius.full,
    opacity: 0.35,
  },
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 6,
    paddingTop: 8,
    paddingBottom: 6,
    minHeight: BAR_HEIGHT,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
    paddingBottom: 2,
    gap: 4,
  },
  activePill: {
    width: 46,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  iconIdle: {
    width: 46,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 10,
    letterSpacing: 0.2,
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: -2,
  },
});

export const TAB_BAR_TOTAL_HEIGHT = BAR_HEIGHT + 28 + 24;
