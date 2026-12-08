import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, View, type ViewProps } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import type { ThemeColors } from "@/constants/theme";
import { radius } from "@/constants/theme";

export type GradientVariant = "card" | "surface" | "panel" | "muted" | "input";

type Props = ViewProps & {
  variant?: GradientVariant;
  onPress?: () => void;
  elevated?: boolean;
  border?: boolean;
  noPadding?: boolean;
};

/** Lightweight gradient fill — use inside existing bordered layouts. */
export function GradientBox({
  children,
  style,
  variant = "card",
}: {
  children?: ReactNode;
  style?: ViewProps["style"];
  variant?: GradientVariant;
}) {
  const { colors } = useTheme();
  return (
    <LinearGradient
      colors={gradientColors(variant, colors)}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={style}
    >
      {children}
    </LinearGradient>
  );
}

export function gradientColors(
  variant: GradientVariant,
  colors: ThemeColors,
): [string, string] {
  switch (variant) {
    case "surface":
      return colors.surfaceGradient;
    case "panel":
      return [colors.panelGradient[0], colors.panelGradient[2]];
    case "muted":
      return colors.mutedGradient;
    case "input":
      return colors.inputGradient;
    default:
      return colors.cardGradient;
  }
}

export function GradientSurface({
  children,
  style,
  variant = "card",
  onPress,
  elevated,
  border = true,
  noPadding,
  ...props
}: Props) {
  const { colors, shadows } = useTheme();
  const gradient = gradientColors(variant, colors);

  const inner = (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        styles.box,
        elevated ? shadows.elevated : shadows.card,
        border && { borderWidth: 1, borderColor: colors.borderLight },
        style,
      ]}
      {...props}
    >
      {border ? (
        <View style={[styles.highlight, { borderColor: colors.borderLight }]} />
      ) : null}
      <View style={!noPadding ? styles.padding : undefined}>{children}</View>
    </LinearGradient>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
        {inner}
      </Pressable>
    );
  }

  return inner;
}

const styles = StyleSheet.create({
  box: {
    borderRadius: radius.xl,
    overflow: "hidden",
  },
  padding: {
    padding: 20,
  },
  highlight: {
    position: "absolute",
    top: 0,
    left: 16,
    right: 16,
    height: 1,
    opacity: 0.65,
    zIndex: 1,
  },
  pressed: { opacity: 0.94 },
});
