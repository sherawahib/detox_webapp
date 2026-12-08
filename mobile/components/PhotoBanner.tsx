import {
  ImageBackground,
  StyleSheet,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export const APP_BANNER = require("@/assets/dashboard-hero.png");

type OverlayVariant = "auth" | "light" | "intro";

type Props = {
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  imageStyle?: StyleProp<ImageStyle>;
  variant?: OverlayVariant;
};

const OVERLAYS: Record<
  OverlayVariant,
  { colors: [string, string, string]; locations: [number, number, number] }
> = {
  /** Sign-in / sign-up — white text over photo */
  auth: {
    colors: ["rgba(10,22,40,0.12)", "rgba(10,22,40,0.45)", "rgba(10,22,40,0.8)"],
    locations: [0, 0.42, 1],
  },
  /** Welcome screen — balanced overlay for logo + buttons */
  intro: {
    colors: ["rgba(10,22,40,0.2)", "rgba(10,22,40,0.42)", "rgba(10,22,40,0.72)"],
    locations: [0, 0.5, 1],
  },
  /** Dashboard — dark text on light fade */
  light: {
    colors: ["transparent", "rgba(255,255,255,0.35)", "rgba(255,255,255,0.82)"],
    locations: [0, 0.55, 1],
  },
};

/**
 * Photo only fills the banner box. Outer overflow:hidden clips the image so it
 * never paints behind the rest of the page (Settings, Products, etc.).
 */
export function PhotoBanner({ children, style, imageStyle, variant = "auth" }: Props) {
  const overlay = OVERLAYS[variant];

  return (
    <View style={[styles.clip, style]}>
      <ImageBackground
        source={APP_BANNER}
        style={StyleSheet.absoluteFill}
        imageStyle={imageStyle}
        resizeMode="cover"
        pointerEvents="none"
      />
      <LinearGradient
        colors={overlay.colors}
        locations={overlay.locations}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: "hidden",
    position: "relative",
  },
});
