import { useEffect, useRef } from "react";
import { Animated, Easing } from "react-native";

type PulseConfig = {
  duration?: number;
  minOpacity?: number;
  maxOpacity?: number;
  minScale?: number;
  maxScale?: number;
};

export function usePulseAnimation(active: boolean, config: PulseConfig = {}) {
  const {
    duration = 1100,
    minOpacity = 0.25,
    maxOpacity = 1,
    minScale = 1,
    maxScale = 1.12,
  } = config;

  const value = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!active) {
      value.stopAnimation();
      value.setValue(0);
      return;
    }

    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(value, {
          toValue: 1,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(value, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    loop.start();
    return () => loop.stop();
  }, [active, duration, value]);

  const opacity = value.interpolate({
    inputRange: [0, 1],
    outputRange: [minOpacity, maxOpacity],
  });

  const scale = value.interpolate({
    inputRange: [0, 1],
    outputRange: [minScale, maxScale],
  });

  return { value, opacity, scale };
}

function ringMotion(ring: Animated.Value, delay: number, baseDuration: number) {
  return Animated.loop(
    Animated.sequence([
      Animated.delay(delay),
      Animated.timing(ring, {
        toValue: 1,
        duration: baseDuration,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(ring, {
        toValue: 0,
        duration: 0,
        useNativeDriver: true,
      }),
    ]),
  );
}

function interpolateRing(ring: Animated.Value) {
  return {
    opacity: ring.interpolate({
      inputRange: [0, 0.4, 1],
      outputRange: [0.55, 0.35, 0],
    }),
    scale: ring.interpolate({
      inputRange: [0, 1],
      outputRange: [0.85, 1.45],
    }),
  };
}

/** Staggered ripple rings — each ring starts offset in the loop. */
export function useRippleRings(active: boolean, count: 2 | 3 = 3, baseDuration = 1400) {
  const ring0 = useRef(new Animated.Value(0)).current;
  const ring1 = useRef(new Animated.Value(0)).current;
  const ring2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const rings = count === 2 ? [ring0, ring1] : [ring0, ring1, ring2];

    if (!active) {
      rings.forEach((r) => {
        r.stopAnimation();
        r.setValue(0);
      });
      return;
    }

    const animations = rings.map((ring, i) =>
      ringMotion(ring, (baseDuration / rings.length) * i, baseDuration),
    );

    animations.forEach((a) => a.start());
    return () => animations.forEach((a) => a.stop());
  }, [active, baseDuration, count, ring0, ring1, ring2]);

  return [ring0, ring1, ring2].slice(0, count).map(interpolateRing);
}
