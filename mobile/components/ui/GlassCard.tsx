import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, View, type ViewProps } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { radius } from "@/constants/theme";

type Props = ViewProps & {
  onPress?: () => void;
  noPadding?: boolean;
  elevated?: boolean;
};

export function GlassCard({
  children,
  style,
  onPress,
  noPadding,
  elevated,
  ...props
}: Props) {
  const { colors, isDark, shadows } = useTheme();

  const inner = (
    <View
      style={[
        styles.inner,
        elevated ? shadows.elevated : shadows.card,
        { borderColor: colors.borderLight },
        noPadding && styles.noPad,
        style,
      ]}
      {...props}
    >
      <LinearGradient
        colors={colors.panelGradient}
        locations={[0, 0.55, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: isDark
              ? "rgba(45,212,191,0.08)"
              : "rgba(255,255,255,0.12)",
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[styles.topHighlight, { backgroundColor: colors.borderLight }]}
      />
      <View style={[styles.content, noPadding && styles.noPad]}>{children}</View>
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [{ flex: 1, alignSelf: "stretch" }, pressed && styles.pressed]}
      >
        {inner}
      </Pressable>
    );
  }

  return inner;
}

const styles = StyleSheet.create({
  inner: {
    borderRadius: radius.xl,
    overflow: "hidden",
    borderWidth: 1,
  },
  topHighlight: {
    position: "absolute",
    top: 0,
    left: 20,
    right: 20,
    height: 1,
    zIndex: 1,
    opacity: 0.8,
  },
  content: {
    padding: 20,
    zIndex: 2,
  },
  noPad: { padding: 0 },
  pressed: { opacity: 0.96, transform: [{ scale: 0.992 }] },
});
