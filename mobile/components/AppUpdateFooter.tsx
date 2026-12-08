import { useMemo, useState } from "react";
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import type { ThemeColors } from "@/constants/theme";
import { fonts, spacing } from "@/constants/theme";
import { canCheckForUpdates, checkForAppUpdate, getAppVersionLabel } from "@/lib/app-updates";

export function AppUpdateFooter() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [checking, setChecking] = useState(false);

  async function onCheckForUpdates() {
    if (checking) return;
    setChecking(true);
    try {
      const result = await checkForAppUpdate();
      if (result.status === "updated") return;
      Alert.alert(
        result.status === "error" ? "Update failed" : "App update",
        result.message,
      );
    } finally {
      setChecking(false);
    }
  }

  const updatesAvailable = canCheckForUpdates();

  return (
    <View style={styles.wrap}>
      <Text style={styles.version}>{getAppVersionLabel()}</Text>
      <Pressable
        onPress={onCheckForUpdates}
        disabled={checking}
        style={({ pressed }) => [styles.btn, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Check for app updates"
      >
        {checking ? (
          <ActivityIndicator size="small" color={colors.teal} />
        ) : (
          <Ionicons name="cloud-download-outline" size={16} color={colors.teal} />
        )}
        <Text style={styles.btnText}>
          {checking ? "Checking…" : updatesAvailable ? "Check for updates" : "About updates"}
        </Text>
      </Pressable>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    wrap: {
      alignItems: "center",
      gap: spacing.sm,
      marginTop: spacing.md,
      paddingBottom: spacing.sm,
    },
    version: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.skyMuted,
    },
    btn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      paddingVertical: 8,
      paddingHorizontal: 12,
    },
    pressed: { opacity: 0.7 },
    btnText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 13,
      color: colors.teal,
    },
  });
}
