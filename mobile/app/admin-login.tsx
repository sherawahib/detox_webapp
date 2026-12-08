import { useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Stack, router, type Href } from "expo-router";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Screen } from "@/components/Screen";
import { useStackScreenOptions } from "@/hooks/useStackScreenOptions";
import { useTheme } from "@/hooks/useTheme";
import { useAdminAuth } from "@/lib/admin-auth-store";
import type { ThemeColors } from "@/constants/theme";
import { fonts, radius, spacing } from "@/constants/theme";

export default function AdminLoginScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const stackOptions = useStackScreenOptions("Admin Login");
  const setPendingCredentials = useAdminAuth(
    (state) => state.setPendingCredentials,
  );
  const loginError = useAdminAuth((state) => state.loginError);
  const setLoginError = useAdminAuth((state) => state.setLoginError);
  const [username, setUsername] = useState("mobileadmin");
  const [password, setPassword] = useState("");

  function continueToPortal() {
    if (!username.trim() || !password) {
      setLoginError("Enter the admin username and password.");
      return;
    }

    setPendingCredentials({ username: username.trim(), password });
    setPassword("");
    router.push("/admin-portal" as Href);
  }

  return (
    <>
      <Stack.Screen
        options={{ ...stackOptions, headerShown: true, headerBackTitle: "Back" }}
      />
      <Screen scroll>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.heroIcon}>
            <Ionicons
              name="shield-checkmark"
              size={34}
              color={colors.teal}
            />
          </View>
          <Text style={styles.title}>Mobile Admin Portal</Text>
          <Text style={styles.subtitle}>
            A separate workspace for patients, messages, sessions, invoices,
            results, diet plans, and portal settings.
          </Text>

          <GlassCard elevated style={styles.card}>
            <Input
              label="Admin username"
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              placeholder="mobileadmin"
            />
            <Input
              label="Admin password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoComplete="current-password"
              placeholder="Enter static portal password"
              onSubmitEditing={continueToPortal}
            />

            {loginError ? (
              <View style={styles.errorBox}>
                <Ionicons
                  name="alert-circle"
                  size={18}
                  color={colors.error}
                />
                <Text style={styles.errorText}>{loginError}</Text>
              </View>
            ) : null}

            <Button
              title="Open Admin Portal"
              onPress={continueToPortal}
              variant="pill"
            />
          </GlassCard>

          <View style={styles.securityNote}>
            <Ionicons
              name="lock-closed-outline"
              size={16}
              color={colors.skyMuted}
            />
            <Text style={styles.securityText}>
              Credentials are used only to create the secure portal session and
              are not saved on the device.
            </Text>
          </View>
        </KeyboardAvoidingView>
      </Screen>
    </>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    heroIcon: {
      width: 64,
      height: 64,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      alignSelf: "center",
      marginTop: spacing.lg,
      backgroundColor: colors.accentSoft,
      borderWidth: 1,
      borderColor: colors.borderLight,
    },
    title: {
      marginTop: spacing.md,
      fontFamily: fonts.display,
      fontSize: 28,
      color: colors.navy,
      textAlign: "center",
    },
    subtitle: {
      marginTop: spacing.sm,
      marginBottom: spacing.lg,
      fontFamily: fonts.body,
      fontSize: 15,
      lineHeight: 22,
      color: colors.skyMuted,
      textAlign: "center",
    },
    card: {
      gap: 2,
    },
    errorBox: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      padding: 12,
      marginBottom: spacing.sm,
      borderRadius: radius.md,
      backgroundColor: `${colors.error}12`,
      borderWidth: 1,
      borderColor: `${colors.error}35`,
    },
    errorText: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 13,
      lineHeight: 18,
      color: colors.error,
    },
    securityNote: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 8,
      marginTop: spacing.md,
      paddingHorizontal: spacing.sm,
    },
    securityText: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 12,
      lineHeight: 18,
      color: colors.skyMuted,
    },
  });
}
