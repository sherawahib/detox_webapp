import { Image, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { PhotoBanner } from "@/components/PhotoBanner";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius, spacing } from "@/constants/theme";

type Props = {
  title: string;
  subtitle: string;
  /** Compact hero for long forms (signup) */
  compact?: boolean;
};

const TRUST_PILLS = [
  { icon: "shield-checkmark" as const, label: "Private & secure" },
  { icon: "medkit" as const, label: "Anonymous care" },
  // Clinic location — re-enable when MOBILE_FEATURES.location is true
  // { icon: "location" as const, label: "Miami clinic" },
];

export function AuthHero({ title, subtitle, compact }: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact]}>
      <PhotoBanner
        variant="auth"
        style={[styles.image, compact && styles.imageCompact]}
        imageStyle={styles.imageInner}
      >
        <View style={[styles.moonWrap, { top: insets.top + spacing.sm }]}>
          <DarkModeToggle variant="onDark" />
        </View>

        <View style={[styles.content, { paddingTop: insets.top + spacing.md }]}>
          <View style={styles.brandRow}>
            <View style={styles.logoWrap}>
              <Image
                source={require("@/assets/health-challenge-logo.png")}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <View>
              <Text style={styles.brand}>Health Challenge Test</Text>
              <Text style={styles.brandSub}>Detox Assessment</Text>
              {/* was: Medical Detox · Miami — re-enable when MOBILE_FEATURES.location is true */}
            </View>
          </View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>

          <View style={styles.pillRow}>
            {TRUST_PILLS.map((pill) => (
              <View key={pill.label} style={styles.pill}>
                <Ionicons name={pill.icon} size={12} color="#fff" />
                <Text style={styles.pillText}>{pill.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <LinearGradient
          colors={["transparent", colors.background]}
          style={styles.bottomFade}
        />
      </PhotoBanner>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
    overflow: "hidden",
    marginBottom: spacing.sm,
  },
  wrapCompact: { marginBottom: 0 },
  image: {
    minHeight: 280,
    justifyContent: "flex-end",
  },
  imageCompact: {
    minHeight: 220,
  },
  imageInner: {
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl + 12,
  },
  moonWrap: {
    position: "absolute",
    right: spacing.lg,
    zIndex: 2,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: spacing.lg,
  },
  logoWrap: {
    padding: 4,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.15)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.28)",
  },
  logo: { width: 46, height: 46, borderRadius: 12 },
  brand: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: "#fff",
    letterSpacing: 0.3,
  },
  brandSub: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: "rgba(255,255,255,0.78)",
    marginTop: 2,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 36,
    color: "#fff",
    letterSpacing: -0.3,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 15,
    marginTop: 10,
    lineHeight: 22,
    color: "rgba(255,255,255,0.9)",
    maxWidth: 340,
  },
  pillRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: spacing.md,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.full,
    backgroundColor: "rgba(255,255,255,0.14)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.22)",
  },
  pillText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    color: "#fff",
  },
  bottomFade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 48,
  },
});
