import { Link, router, type Href } from "expo-router";
import { useEffect, useMemo, useState } from "react";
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
import { resetActiveApiUrl } from "@/lib/api-url";
import type { ThemeColors } from "@/constants/theme";
import { fonts, radius, spacing } from "@/constants/theme";

export default function LoginScreen() {
  const login = useAuth((s) => s.login);
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const bgGradient = useMemo(
    () => colors.screenGradient.slice(0, 3) as [string, string, string],
    [colors],
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    resetActiveApiUrl();
  }, []);

  async function handleLogin() {
    setError("");
    setLoading(true);
    try {
      await login(email.trim(), password);
      router.replace("/(tabs)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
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
            title="Welcome back"
            subtitle="Your patient portal for detox results and AI wellness support."
          />

          <View style={styles.formWrap}>
            <AuthFeatureStrip />

            <GlassCard style={styles.formCard} elevated>
              <View style={styles.cardHeader}>
                <Ionicons name="lock-closed-outline" size={20} color={colors.teal} />
                <Text style={styles.cardTitle}>Sign in securely</Text>
              </View>

              <Input
                label="Email address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                placeholder="you@email.com"
              />
              <Input
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                placeholder="Your password"
              />
              {error ? (
                <View style={[styles.errorBox, { backgroundColor: `${colors.error}12`, borderColor: `${colors.error}33` }]}>
                  <Ionicons name="alert-circle" size={16} color={colors.error} />
                  <Text style={styles.error}>{error}</Text>
                </View>
              ) : null}
              <Button title="Sign in" onPress={handleLogin} loading={loading} variant="pill" />
              <Link href="/forgot-password" style={styles.link}>
                Forgot password?
              </Link>

              <SocialAuthButtons
                mode="signin"
                onSuccess={() => router.replace("/(tabs)")}
              />
            </GlassCard>

            <GradientSurface variant="surface" noPadding style={styles.footerCard}>
              <Text style={styles.footerText}>New to Health Challenge Test? </Text>
              <Link href="/signup" style={styles.linkBold}>
                Create free account
              </Link>
            </GradientSurface>

            <Link href={"/admin-login" as Href} style={styles.adminLink}>
              Admin login
            </Link>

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
    errorBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 12,
      borderRadius: radius.md,
      borderWidth: 1,
      marginBottom: 12,
    },
    error: { flex: 1, fontFamily: fonts.body, color: colors.error, fontSize: 14 },
    link: {
      fontFamily: fonts.bodyMedium,
      color: colors.teal,
      textAlign: "center",
      marginTop: 16,
      fontSize: 14,
    },
    footerCard: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 14,
      borderRadius: radius.lg,
      borderWidth: 1,
    },
    footerText: { fontFamily: fonts.body, color: colors.skyMuted, fontSize: 14 },
    linkBold: { fontFamily: fonts.bodyBold, color: colors.teal, fontSize: 14 },
    adminLink: {
      minHeight: 44,
      paddingVertical: 13,
      marginTop: spacing.sm,
      fontFamily: fonts.bodyBold,
      color: colors.teal,
      textAlign: "center",
      fontSize: 14,
    },
  });
}
