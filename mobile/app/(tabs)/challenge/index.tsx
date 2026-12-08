import { useMemo } from "react";
import { router } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { PhotoBanner } from "@/components/PhotoBanner";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { useTheme } from "@/hooks/useTheme";
import type { ThemeColors } from "@/constants/theme";
import { fonts, spacing } from "@/constants/theme";

const FEATURES = [
  { icon: "grid-outline" as const, text: "8 wellness categories" },
  { icon: "speedometer-outline" as const, text: "Instant toxic load score" },
  { icon: "mail-outline" as const, text: "Results saved to your profile" },
  { icon: "medkit-outline" as const, text: "Personalized package plan" },
];

export default function ChallengeTab() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <Screen scroll inTabs padded={false}>
      <PhotoBanner variant="auth" style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroTopSpacer} />
          <DarkModeToggle variant="onDark" />
        </View>
        <View style={styles.heroBadge}>
          <Ionicons name="leaf" size={14} color={colors.textOnHero} />
          <Text style={styles.heroBadgeText}>Health Challenge Test</Text>
        </View>
        <Text style={styles.title}>Discover your toxic load</Text>
        <Text style={styles.sub}>
          Clinical-style wellness assessment — 63 questions, personalized scoring, and a
          treatment package matched to your body.
        </Text>
      </PhotoBanner>

      <View style={styles.body}>
        <GlassCard style={styles.mainCard}>
          <Text style={styles.cardTitle}>What you get</Text>
          {FEATURES.map((f) => (
            <View key={f.text} style={styles.featureRow}>
              <View style={styles.featureIcon}>
                <Ionicons name={f.icon} size={18} color={colors.teal} />
              </View>
              <Text style={styles.featureText}>{f.text}</Text>
            </View>
          ))}
        </GlassCard>

        <View style={styles.timeRow}>
          {[
            { num: "63", label: "Questions" },
            { num: "~15", label: "Minutes" },
            { num: "8", label: "Categories" },
          ].map((item) => (
            <GlassCard key={item.label} style={styles.timeCard} noPadding>
              <View style={styles.timeInner}>
                <Text style={styles.timeNum}>{item.num}</Text>
                <Text style={styles.timeLabel}>{item.label}</Text>
              </View>
            </GlassCard>
          ))}
        </View>

        <Button
          title="Begin assessment"
          variant="pill"
          onPress={() => router.push("/(tabs)/challenge/assessment")}
          style={styles.cta}
        />
      </View>
    </Screen>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    hero: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.xxl,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
      overflow: "hidden",
    },
    heroTop: {
      flexDirection: "row",
      alignItems: "center",
      marginBottom: spacing.sm,
    },
    heroTopSpacer: { flex: 1 },
    heroBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      alignSelf: "flex-start",
      backgroundColor: "rgba(255,255,255,0.15)",
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 999,
      marginBottom: spacing.md,
    },
    heroBadgeText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.textOnHero,
    },
    title: {
      fontFamily: fonts.display,
      fontSize: 28,
      color: colors.textOnHero,
      lineHeight: 34,
    },
    sub: {
      fontFamily: fonts.body,
      fontSize: 15,
      color: colors.textOnHeroMuted,
      lineHeight: 22,
      marginTop: 10,
    },
    body: { paddingHorizontal: spacing.lg, paddingTop: spacing.lg },
    mainCard: { marginTop: -spacing.xl, marginBottom: spacing.md },
    cardTitle: {
      fontFamily: fonts.displayMedium,
      fontSize: 18,
      color: colors.navy,
      marginBottom: 14,
    },
    featureRow: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 12 },
    featureIcon: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: colors.accentSoft,
      alignItems: "center",
      justifyContent: "center",
    },
    featureText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 15,
      color: colors.navy,
      flex: 1,
    },
    timeRow: { flexDirection: "row", gap: 10, marginBottom: spacing.lg },
    timeCard: { flex: 1 },
    timeInner: { padding: 14, alignItems: "center" },
    timeNum: { fontFamily: fonts.display, fontSize: 24, color: colors.teal },
    timeLabel: {
      fontFamily: fonts.body,
      fontSize: 11,
      color: colors.skyMuted,
      marginTop: 2,
    },
    cta: { marginBottom: spacing.md },
  });
}
