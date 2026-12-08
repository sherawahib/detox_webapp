import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, View, type ViewStyle } from "react-native";
import { useTheme } from "@/hooks/useTheme";

type OrbConfig = {
  style: ViewStyle;
  opacity: number;
  driftX: number;
  driftY: number;
  duration: number;
  delay?: number;
};

function FloatingOrb({
  color,
  style,
  opacity,
  driftX,
  driftY,
  duration,
  delay = 0,
}: OrbConfig & { color: string }) {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(progress, {
          toValue: 1,
          duration: duration / 2,
          delay,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(progress, {
          toValue: 0,
          duration: duration / 2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [progress, duration, delay]);

  const translateX = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, driftX, 0],
  });
  const translateY = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, driftY, 0],
  });
  const scale = progress.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 1.04, 1],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.orb,
        style,
        {
          backgroundColor: color,
          opacity,
          transform: [{ translateX }, { translateY }, { scale }],
        },
      ]}
    />
  );
}

const ORBS: OrbConfig[] = [
  {
    style: { width: 260, height: 260, top: -100, right: -80 },
    opacity: 0.42,
    driftX: -14,
    driftY: 20,
    duration: 9000,
  },
  {
    style: { width: 180, height: 180, top: "38%", left: -70 },
    opacity: 0.28,
    driftX: 16,
    driftY: -18,
    duration: 11000,
    delay: 400,
  },
  {
    style: { width: 240, height: 240, bottom: 100, right: -90 },
    opacity: 0.32,
    driftX: -12,
    driftY: 16,
    duration: 10000,
    delay: 800,
  },
];

export function FloatingOrbs() {
  const { colors } = useTheme();
  const orbColors = [colors.orbTop, colors.orbMid, colors.orbBottom];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {ORBS.map((orb, i) => (
        <FloatingOrb key={i} color={orbColors[i] ?? colors.orbTop} {...orb} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  orb: {
    position: "absolute",
    borderRadius: 999,
  },
});
