import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { gradientColors } from "@/components/ui/GradientSurface";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius } from "@/constants/theme";

const FEATURES = [
  { icon: "clipboard-outline" as const, label: "Detox test", sub: "63-question score" },
  // Booking — re-enable when MOBILE_FEATURES.booking is true
  // { icon: "calendar-outline" as const, label: "Book sessions", sub: "Therapy with your care team" },
  { icon: "sparkles-outline" as const, label: "AI Coach", sub: "Wellness guidance" },
];

export function AuthFeatureStrip() {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      {FEATURES.map((f) => (
        <LinearGradient
          key={f.label}
          colors={gradientColors("surface", colors)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.item, { borderColor: colors.borderLight }]}
        >
          <View style={[styles.iconWrap, { backgroundColor: colors.accentSoft }]}>
            <Ionicons name={f.icon} size={18} color={colors.teal} />
          </View>
          <Text style={[styles.label, { color: colors.navy }]} numberOfLines={1}>
            {f.label}
          </Text>
          <Text style={[styles.sub, { color: colors.skyMuted }]} numberOfLines={1}>
            {f.sub}
          </Text>
        </LinearGradient>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  item: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    textAlign: "center",
  },
  sub: {
    fontFamily: fonts.body,
    fontSize: 9,
    textAlign: "center",
    marginTop: 2,
  },
});
