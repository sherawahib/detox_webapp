import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { GlassCard } from "@/components/ui/GlassCard";
import { Screen } from "@/components/Screen";
import { useStackScreenOptions } from "@/hooks/useStackScreenOptions";
import { useTheme } from "@/hooks/useTheme";
import { api, type ClinicInfo } from "@/lib/api";
import { FALLBACK_CLINIC } from "@/lib/clinic";
import type { ThemeColors } from "@/constants/theme";
import { fonts, radius, spacing } from "@/constants/theme";

export default function LocationScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const stackOptions = useStackScreenOptions("Clinic");
  const [clinic, setClinic] = useState<ClinicInfo>(FALLBACK_CLINIC);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .clinic()
      .then(setClinic)
      .catch(() => setClinic(FALLBACK_CLINIC))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Stack.Screen options={{ ...stackOptions, headerBackTitle: "Back", headerTintColor: colors.teal }} />
      <Screen scroll padded={false}>
        <View style={styles.hero}>
          <LinearGradient
            colors={[colors.accentSoft, colors.surfaceMuted]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.heroGradient}
          >
            <View style={styles.heroRow}>
              <View style={[styles.photoWrap, { borderColor: colors.teal }]}>
                <Image
                  source={require("@/assets/dashboard-hero.png")}
                  style={styles.photo}
                  resizeMode="cover"
                />
              </View>
              <View style={styles.heroText}>
                <Text style={styles.heroEyebrow}>Your care team</Text>
                <Text style={styles.heroDoctor}>Anonymous</Text>
                <Text style={styles.heroClinic}>{clinic.name}</Text>
              </View>
            </View>
          </LinearGradient>
        </View>

        <View style={styles.body}>
          {loading ? (
            <ActivityIndicator color={colors.teal} style={{ marginVertical: 24 }} />
          ) : null}

          <GlassCard>
            <Text style={styles.sectionTitle}>Clinic info</Text>
            <Text style={styles.privacyNote}>
              For privacy, this app does not display the practitioner name, street
              address, or phone number. Reach the care team in the app.
            </Text>

            <View style={styles.row}>
              <View style={styles.iconBubble}>
                <Ionicons name="time" size={18} color={colors.teal} />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowLabel}>Hours</Text>
                <Text style={styles.text}>{clinic.hours}</Text>
              </View>
            </View>

            <View style={styles.row}>
              <View style={styles.iconBubble}>
                <Ionicons name="location" size={18} color={colors.teal} />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowLabel}>Region</Text>
                <Text style={styles.text}>South Florida</Text>
              </View>
            </View>
          </GlassCard>

          <Pressable
            style={[styles.primaryBtn, { backgroundColor: colors.teal }]}
            onPress={() => router.push("/doctor-messages")}
          >
            <Ionicons name="chatbubbles" size={18} color="#fff" />
            <Text style={styles.primaryBtnText}>Message care team</Text>
          </Pressable>
        </View>
      </Screen>
    </>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    hero: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
    },
    heroGradient: {
      borderRadius: radius.xl,
      padding: spacing.md,
      borderWidth: 1,
      borderColor: colors.borderLight,
    },
    heroRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
    },
    photoWrap: {
      width: 88,
      height: 88,
      borderRadius: 44,
      borderWidth: 3,
      overflow: "hidden",
      backgroundColor: "#fff",
    },
    photo: {
      width: "100%",
      height: "100%",
    },
    heroText: {
      flex: 1,
    },
    heroEyebrow: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.skyMuted,
      letterSpacing: 0.4,
      textTransform: "uppercase",
    },
    heroDoctor: {
      fontFamily: fonts.display,
      fontSize: 20,
      color: colors.navy,
      marginTop: 4,
      lineHeight: 26,
    },
    heroClinic: {
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.teal,
      marginTop: 4,
    },
    body: { padding: spacing.lg },
    sectionTitle: {
      fontFamily: fonts.display,
      fontSize: 22,
      color: colors.navy,
      marginBottom: spacing.sm,
    },
    privacyNote: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.skyMuted,
      lineHeight: 20,
      marginBottom: spacing.md,
    },
    row: { flexDirection: "row", gap: 12, marginBottom: 16, alignItems: "flex-start" },
    rowBody: { flex: 1 },
    rowLabel: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.skyMuted,
      marginBottom: 2,
      textTransform: "uppercase",
      letterSpacing: 0.3,
    },
    iconBubble: {
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: colors.accentSoft,
      alignItems: "center",
      justifyContent: "center",
    },
    text: { fontFamily: fonts.body, fontSize: 15, color: colors.navy, lineHeight: 22 },
    primaryBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginTop: spacing.lg,
      paddingVertical: 15,
      borderRadius: radius.lg,
    },
    primaryBtnText: {
      fontFamily: fonts.bodyBold,
      fontSize: 15,
      color: "#fff",
    },
  });
}
