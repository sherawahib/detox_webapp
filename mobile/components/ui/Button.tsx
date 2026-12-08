import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius } from "@/constants/theme";

type Props = {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost" | "pill";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
};

export function Button({
  title,
  onPress,
  variant = "primary",
  loading,
  disabled,
  style,
}: Props) {
  const { colors, shadows } = useTheme();
  const isPrimary = variant === "primary" || variant === "pill";

  if ((isPrimary || variant === "secondary") && !disabled && !loading) {
    const gradientColors =
      variant === "secondary" ? colors.surfaceGradient : colors.heroGradient;

    return (
      <Pressable
        onPress={onPress}
        disabled={disabled || loading}
        style={({ pressed }) => [
          styles.base,
          isPrimary ? shadows.float : shadows.card,
          variant === "pill" && styles.pill,
          style,
          pressed && styles.pressed,
        ]}
      >
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[
            styles.gradient,
            variant === "pill" && styles.pill,
            variant === "secondary" && [
              styles.secondary,
              { borderColor: colors.borderLight },
            ],
          ]}
        >
          {isPrimary ? <View style={styles.shine} /> : null}
          <Text
            style={[
              styles.text,
              isPrimary ? styles.textPrimary : [styles.textSecondary, { color: colors.navy }],
            ]}
          >
            {title}
          </Text>
        </LinearGradient>
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        variant === "primary" && [
          styles.primaryDisabled,
          { backgroundColor: colors.teal },
          shadows.float,
        ],
        variant === "pill" && styles.pill,
        variant === "secondary" && [styles.secondary, shadows.card],
        variant === "ghost" && styles.ghost,
        (disabled || loading) && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={isPrimary ? colors.white : colors.teal} />
      ) : (
        <Text
          style={[
            styles.text,
            isPrimary ? styles.textPrimary : [styles.textSecondary, { color: colors.navy }],
          ]}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  gradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
    minHeight: 54,
  },
  shine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "45%",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  pill: { borderRadius: radius.full },
  primaryDisabled: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  secondary: {
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  ghost: {
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    elevation: 0,
  },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.94, transform: [{ scale: 0.985 }] },
  text: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    letterSpacing: 0.4,
  },
  textPrimary: { color: "#ffffff" },
  textSecondary: {},
});
