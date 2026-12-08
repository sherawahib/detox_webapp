import { Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";

type Props = {
  size?: number;
  /** Use on dark hero / video backgrounds (intro, auth). */
  variant?: "default" | "onDark";
};

export function DarkModeToggle({ size = 22, variant = "default" }: Props) {
  const { isDark, toggleDark, colors } = useTheme();

  // Solid white box so the control stays readable on heroes, banners, and dark UI.
  const backgroundColor = "#ffffff";
  const iconColor = colors.teal;
  const borderColor =
    variant === "onDark" ? "rgba(15,39,68,0.12)" : colors.borderLight;

  return (
    <Pressable
      onPress={() => void toggleDark()}
      style={[styles.btn, { backgroundColor, borderColor }]}
      accessibilityRole="button"
      accessibilityLabel={isDark ? "Switch to light mode" : "Switch to dark mode"}
      hitSlop={8}
    >
      <Ionicons name={isDark ? "moon" : "moon-outline"} size={size} color={iconColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
