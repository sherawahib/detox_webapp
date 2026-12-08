import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { useMemo } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { WelcomeVideoBackground } from "@/components/WelcomeVideoBackground";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { useAuth } from "@/lib/auth-store";
import { useTheme } from "@/hooks/useTheme";
import type { ThemeColors } from "@/constants/theme";
import { fonts, radius, spacing } from "@/constants/theme";

export default function IntroScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const patient = useAuth((s) => s.patient);

  function goToSignUp() {
    router.push("/signup");
  }

  function goToSignIn() {
    if (patient) {
      router.replace("/(tabs)");
      return;
    }
    router.push("/login");
  }

  return (
    <View style={styles.root}>
      <WelcomeVideoBackground />

      <SafeAreaView style={styles.safe}>
        <View style={[styles.bannerMoon, { top: insets.top + spacing.sm }]}>
          <DarkModeToggle variant="onDark" />
        </View>
        <View style={styles.content}>
          <Image
            source={require("@/assets/health-challenge-logo.png")}
            style={styles.logo}
            resizeMode="contain"
            accessibilityLabel="Health Challenge Test logo"
          />

          <Text style={styles.welcome}>Welcome to</Text>
          <Text style={styles.brand}>Health Challenge Test</Text>
          <Text style={styles.tagline}>
            Track your health, improve your habits, and feel your best. Small steps. Big
            results.
          </Text>

          <View style={styles.actions}>
            <Pressable
              onPress={goToSignUp}
              style={({ pressed }) => [styles.primaryBtn, pressed && styles.pressed]}
            >
              <LinearGradient
                colors={colors.heroGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.primaryGradient}
              >
                <View style={styles.btnShine} />
                <Text style={styles.primaryText}>Sign Up</Text>
              </LinearGradient>
            </Pressable>

            <Pressable
              onPress={goToSignIn}
              style={({ pressed }) => [styles.secondaryBtn, pressed && styles.pressed]}
            >
              <Text style={styles.secondaryText}>Sign In</Text>
            </Pressable>

            <Pressable
              onPress={() => router.push("/admin-login" as Href)}
              style={({ pressed }) => [styles.adminBtn, pressed && styles.pressed]}
              accessibilityRole="button"
              accessibilityLabel="Open admin login"
            >
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={colors.textOnHero}
              />
              <Text style={styles.adminText}>Admin Portal</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.navyDark,
    },
    safe: {
      flex: 1,
    },
    bannerMoon: {
      position: "absolute",
      right: spacing.lg,
      zIndex: 10,
    },
    content: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xl,
    },
    logo: {
      width: 176,
      height: 176,
      marginBottom: spacing.lg,
      backgroundColor: "transparent",
    },
    welcome: {
      fontFamily: fonts.bodyMedium,
      fontSize: 16,
      color: colors.textOnHeroMuted,
      marginBottom: 4,
      letterSpacing: 0.2,
    },
    brand: {
      fontFamily: fonts.display,
      fontSize: 32,
      lineHeight: 38,
      letterSpacing: -0.3,
      color: colors.textOnHero,
      textAlign: "center",
      marginBottom: spacing.md,
    },
    tagline: {
      fontFamily: fonts.body,
      fontSize: 15,
      lineHeight: 23,
      color: colors.textOnHeroMuted,
      textAlign: "center",
      maxWidth: 320,
      marginBottom: spacing.xl,
    },
    actions: {
      width: "100%",
      maxWidth: 340,
      gap: 12,
    },
    primaryBtn: {
      borderRadius: radius.full,
      overflow: "hidden",
      shadowColor: colors.navyDark,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.28,
      shadowRadius: 14,
      elevation: 6,
    },
    primaryGradient: {
      minHeight: 54,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 16,
      paddingHorizontal: 24,
      borderRadius: radius.full,
    },
    btnShine: {
      position: "absolute",
      top: 0,
      left: 0,
      right: 0,
      height: "42%",
      backgroundColor: "rgba(255,255,255,0.14)",
      borderTopLeftRadius: radius.full,
      borderTopRightRadius: radius.full,
    },
    primaryText: {
      fontFamily: fonts.bodyBold,
      fontSize: 16,
      color: colors.white,
      letterSpacing: 0.4,
    },
    secondaryBtn: {
      minHeight: 54,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 16,
      paddingHorizontal: 24,
      borderRadius: radius.full,
      backgroundColor: "rgba(255,255,255,0.14)",
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.35)",
    },
    secondaryText: {
      fontFamily: fonts.bodyBold,
      fontSize: 16,
      color: colors.textOnHero,
      letterSpacing: 0.3,
    },
    adminBtn: {
      minHeight: 48,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      paddingHorizontal: 20,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: "rgba(255,255,255,0.28)",
      backgroundColor: "rgba(15,23,42,0.28)",
    },
    adminText: {
      fontFamily: fonts.bodyBold,
      fontSize: 14,
      color: colors.textOnHero,
      letterSpacing: 0.2,
    },
    pressed: {
      opacity: 0.92,
      transform: [{ scale: 0.985 }],
    },
  });
}
