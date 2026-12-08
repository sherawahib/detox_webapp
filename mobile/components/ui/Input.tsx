import { StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius } from "@/constants/theme";

type Props = TextInputProps & {
  label: string;
  error?: string;
};

export function Input({ label, error, style, ...props }: Props) {
  const { colors, isDark, shadows } = useTheme();

  const fieldBg = isDark ? "#1a2d3a" : "#ffffff";
  const borderColor = error ? colors.error : isDark ? "#3d5a6a" : "#94c4c0";

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: colors.navy }]}>{label}</Text>
      <View
        style={[
          styles.inputShell,
          shadows.card,
          {
            backgroundColor: fieldBg,
            borderColor,
          },
        ]}
      >
        <TextInput
          placeholderTextColor={isDark ? "#64748b" : "#7a8f9e"}
          style={[styles.input, { color: colors.navy }, style]}
          {...props}
        />
      </View>
      {error ? <Text style={[styles.error, { color: colors.error }]}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 18 },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  inputShell: {
    borderRadius: radius.md,
    borderWidth: 1.5,
    overflow: "hidden",
  },
  input: {
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontFamily: fonts.body,
    fontSize: 16,
    backgroundColor: "transparent",
  },
  error: { fontFamily: fonts.body, fontSize: 12, marginTop: 6 },
});
