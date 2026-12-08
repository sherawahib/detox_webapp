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
import { AuthHero } from "@/components/AuthHero";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { GradientSurface } from "@/components/ui/GradientSurface";
import { Input } from "@/components/ui/Input";
import { useTheme } from "@/hooks/useTheme";
import { api } from "@/lib/api";
import type { ThemeColors } from "@/constants/theme";
import { fonts, radius, spacing } from "@/constants/theme";

export default function ForgotPasswordScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const bgGradient = useMemo(
    () => colors.screenGradient.slice(0, 3) as [string, string, string],
    [colors],
  );
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [step, setStep] = useState<"email" | "reset">("email");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendReset() {
    setError("");
    setLoading(true);
    try {
      const res = await api.forgotPassword(email.trim());
      setMessage(res.message);
      setStep("reset");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword() {
    setError("");
    setLoading(true);
    try {
      await api.resetPassword(token.trim(), password);
      router.replace("/login");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Reset failed");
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
            title="Reset password"
            subtitle="Enter your email and we'll send a secure reset code to get you back in."
          />

          <View style={styles.formWrap}>
            <GlassCard style={styles.formCard} elevated>
              <View style={styles.cardHeader}>
                <Ionicons
                  name={step === "email" ? "mail-outline" : "key-outline"}
                  size={20}
                  color={colors.teal}
                />
                <Text style={styles.cardTitle}>
                  {step === "email" ? "Request reset code" : "Set new password"}
                </Text>
              </View>

              {step === "email" ? (
                <>
                  <Text style={styles.hint}>
                    Use the email address linked to your Health Challenge Test patient account.
                  </Text>
                  <Input
                    label="Email address"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholder="you@email.com"
                  />
                  {error ? (
                    <View style={[styles.errorBox, { backgroundColor: `${colors.error}12`, borderColor: `${colors.error}33` }]}>
                      <Ionicons name="alert-circle" size={16} color={colors.error} />
                      <Text style={styles.error}>{error}</Text>
                    </View>
                  ) : null}
                  <Button title="Send reset code" onPress={sendReset} loading={loading} variant="pill" />
                </>
              ) : (
                <>
                  <View style={[styles.successBox, { backgroundColor: `${colors.teal}12`, borderColor: `${colors.teal}33` }]}>
                    <Ionicons name="checkmark-circle" size={16} color={colors.teal} />
                    <Text style={[styles.successText, { color: colors.navy }]}>{message}</Text>
                  </View>
                  <Input
                    label="Reset code"
                    value={token}
                    onChangeText={setToken}
                    autoCapitalize="characters"
                    placeholder="From your email"
                  />
                  <Input
                    label="New password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                    placeholder="8+ characters"
                  />
                  {error ? (
                    <View style={[styles.errorBox, { backgroundColor: `${colors.error}12`, borderColor: `${colors.error}33` }]}>
                      <Ionicons name="alert-circle" size={16} color={colors.error} />
                      <Text style={styles.error}>{error}</Text>
                    </View>
                  ) : null}
                  <Button title="Update password" onPress={resetPassword} loading={loading} variant="pill" />
                </>
              )}
            </GlassCard>

            <GradientSurface variant="surface" noPadding style={styles.footerCard}>
              <Text style={styles.footerText}>Remember your password? </Text>
              <Link href="/login" style={styles.link}>
                Back to sign in
              </Link>
            </GradientSurface>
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
    hint: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: colors.skyMuted,
      lineHeight: 20,
      marginBottom: spacing.md,
    },
    successBox: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      padding: 12,
      borderRadius: radius.md,
      borderWidth: 1,
      marginBottom: spacing.md,
    },
    successText: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 20,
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
    footerCard: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 14,
      borderRadius: radius.lg,
      borderWidth: 1,
    },
    footerText: { fontFamily: fonts.body, color: colors.skyMuted, fontSize: 14 },
    link: { fontFamily: fonts.bodyBold, color: colors.teal, fontSize: 14 },
  });
}
