import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius, spacing } from "@/constants/theme";

type Props = {
  message: string;
  apiUrl?: string;
  triedUrls?: string[];
  onRetry?: () => void;
};

export function ApiConnectionBanner({ message, apiUrl, triedUrls, onRetry }: Props) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor: `${colors.warning}18`,
          borderColor: `${colors.warning}55`,
        },
      ]}
    >
      <Ionicons name="cloud-offline-outline" size={20} color={colors.warning} />
      <View style={styles.copy}>
        <Text style={[styles.title, { color: colors.navy }]}>Not connected to backend</Text>
        <Text style={[styles.body, { color: colors.skyMuted }]}>{message}</Text>
        {apiUrl ? (
          <Text style={[styles.url, { color: colors.teal }]} selectable>
            API: {apiUrl}
          </Text>
        ) : null}
        {triedUrls && triedUrls.length > 1 ? (
          <Text style={[styles.body, { color: colors.skyMuted, marginTop: 4 }]}>
            Tried: {triedUrls.join(", ")}
          </Text>
        ) : null}
      </View>
      {onRetry ? (
        <Pressable onPress={onRetry} style={[styles.retry, { backgroundColor: colors.teal }]}>
          <Text style={styles.retryText}>Retry</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  copy: { flex: 1 },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    marginBottom: 4,
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 17,
  },
  url: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    marginTop: 6,
  },
  retry: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.md,
    alignSelf: "center",
  },
  retryText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
    color: "#fff",
  },
});
