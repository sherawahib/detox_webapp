import { useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import type { ThemeColors, ThemeShadows } from "@/constants/theme";
import { fonts } from "@/constants/theme";

const CENTER_SIZE = 58;
const ZOOM_CYCLE_MS = 4200;

type Props = {
  focused: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  iconFocused: keyof typeof Ionicons.glyphMap;
  label: string;
  colors: ThemeColors;
  shadows: ThemeShadows;
  onPress: () => void;
};

export function DetoxCenterTab({
  focused,
  icon,
  iconFocused,
  label,
  colors,
  shadows,
  onPress,
}: Props) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: ZOOM_CYCLE_MS / 2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: ZOOM_CYCLE_MS / 2,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const iconScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: focused ? [1, 1.1] : [0.94, 1.06],
  });

  return (
    <View style={styles.centerSlot}>
      <Pressable onPress={onPress} style={styles.centerBtnOuter}>
        <Animated.View style={{ transform: [{ scale: iconScale }] }}>
          <LinearGradient
            colors={
              focused
                ? [colors.gradientStart, colors.teal, colors.tealLight]
                : ["#0c4a6e", colors.gradientStart, colors.teal]
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.centerBtn,
              { borderColor: colors.cardElevated },
              shadows.glow,
            ]}
          >
            <Ionicons name={focused ? iconFocused : icon} size={26} color={colors.white} />
          </LinearGradient>
        </Animated.View>
        <Text
          style={[
            styles.centerLabel,
            { color: colors.skyMuted },
            focused && { color: colors.teal, fontFamily: fonts.bodyBold },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  centerSlot: {
    flex: 1,
    alignItems: "center",
    marginTop: -28,
  },
  centerBtnOuter: {
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    width: CENTER_SIZE + 36,
    height: CENTER_SIZE + 12,
  },
  centerBtn: {
    width: CENTER_SIZE,
    height: CENTER_SIZE,
    borderRadius: CENTER_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 3,
  },
  centerLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
    marginTop: 2,
  },
});
