import { Link, router } from "expo-router";
import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { AuthFeatureStrip } from "@/components/AuthFeatureStrip";
import { AuthHero } from "@/components/AuthHero";
import { SocialAuthButtons } from "@/components/SocialAuthButtons";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientSurface } from "@/components/ui/GradientSurface";
import { Input } from "@/components/ui/Input";
import { useTheme } from "@/hooks/useTheme";
import { AppUpdateFooter } from "@/components/AppUpdateFooter";
import { useAuth } from "@/lib/auth-store";
import type { ThemeColors } from "@/constants/theme";
import { fonts, radius, spacing } from "@/constants/theme";

const SIGNUP_PERKS = [
  "Free detox challenge assessment",
  "Personal toxic load score & charts",
  // Booking — re-enable when MOBILE_FEATURES.booking is true
  // "Book therapy with your care team",
];

export default function SignupScreen() {
  const register = useAuth((s) => s.register);
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const bgGradient = useMemo(
    () => colors.screenGradient.slice(0, 3) as [string, string, string],
    [colors],
  );
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup() {
    setError("");
    setLoading(true);
    try {
      await register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        phone: phone.trim() || undefined,
      });
      router.replace("/(tabs)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.root}>
      <LinearGradient colors={bgGradient} style={StyleSheet.absoluteFill} />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled" bounces={false} showsVerticalScrollIndicator={false}>
          <AuthHero
            compact
            title="Join Health Challenge Test"
            subtitle="Create your free patient account — start your detox wellness journey today."
          />

          <View style={styles.formWrap}>
            <GradientSurface variant="surface" noPadding style={styles.perksCard}>
              <Text style={[styles.perksTitle, { color: colors.navy }]}>What you get</Text>
              {SIGNUP_PERKS.map((perk) => (
                <View key={perk} style={styles.perkRow}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.teal} />
                  <Text style={[styles.perkText, { color: colors.navy }]}>{perk}</Text>
                </View>
              ))}
            </GradientSurface>

            <AuthFeatureStrip />

            <GlassCard style={styles.formCard} elevated>
              <View style={styles.cardHeader}>
                <Ionicons name="person-add-outline" size={20} color={colors.teal} />
                <Text style={styles.cardTitle}>Your details</Text>
              </View>

              <View style={styles.row}>
                <View style={styles.half}>
                  <Input label="First name" value={firstName} onChangeText={setFirstName} placeholder="Jane" />
                </View>
                <View style={styles.half}>
                  <Input label="Last name" value={lastName} onChangeText={setLastName} placeholder="Doe" />
                </View>
              </View>
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="you@email.com"
              />
              <Input
                label="Phone (optional)"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="Optional"
              />
              <Input
                label="Password (8+ characters)"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="Create a strong password"
              />
              {error ? (
                <View style={[styles.errorBox, { backgroundColor: `${colors.error}12`, borderColor: `${colors.error}33` }]}>
                  <Ionicons name="alert-circle" size={16} color={colors.error} />
                  <Text style={styles.error}>{error}</Text>
                </View>
              ) : null}
              <Button title="Create free account" onPress={handleSignup} loading={loading} variant="pill" />

              <SocialAuthButtons
                mode="signup"
                onSuccess={() => router.replace("/(tabs)")}
              />
            </GlassCard>

            <GradientSurface variant="surface" noPadding style={styles.footerCard}>
              <Text style={styles.footerText}>Already registered? </Text>
              <Link href="/login" style={styles.link}>
                Sign in
              </Link>
            </GradientSurface>

            <AppUpdateFooter />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    flex: { flex: 1 },
    formWrap: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    perksCard: {
      borderRadius: radius.lg,
      borderWidth: 1,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    perksTitle: {
      fontFamily: fonts.bodyBold,
      fontSize: 13,
      marginBottom: 10,
      textTransform: "uppercase",
      letterSpacing: 0.5,
    },
    perkRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 6,
    },
    perkText: {
      fontFamily: fonts.body,
      fontSize: 14,
      flex: 1,
    },
    formCard: { marginBottom: spacing.md },
    cardHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: spacing.md,
    },
    cardTitle: {
      fontFamily: fonts.displayMedium,
      fontSize: 18,
      color: colors.navy,
    },
    row: { flexDirection: "row", gap: 12 },
    half: { flex: 1 },
    errorBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 12,
      borderRadius: radius.md,
      borderWidth: 1,
      marginBottom: 12,
    },
    error: { flex: 1, fontFamily: fonts.body, color: colors.error },
    footerCard: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 14,
      borderRadius: radius.lg,
      borderWidth: 1,
    },
    footerText: { fontFamily: fonts.body, color: colors.skyMuted },
    link: { fontFamily: fonts.bodyBold, color: colors.teal },
  });
}
