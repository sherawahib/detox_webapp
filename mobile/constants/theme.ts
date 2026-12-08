import type { TextStyle, ViewStyle } from "react-native";

export type ThemeColors = {
  navy: string;
  navyDark: string;
  teal: string;
  tealLight: string;
  tealDark: string;
  cyan: string;
  sky: string;
  skyLight: string;
  skyMuted: string;
  white: string;
  background: string;
  backgroundAlt: string;
  /** Tinted panel fill for boxes, quick actions, settings rows */
  surface: string;
  /** Softer panel for placeholders, map shells, secondary areas */
  surfaceMuted: string;
  card: string;
  cardElevated: string;
  /** Sky-blue → sea-green panel fills */
  cardGradient: [string, string];
  surfaceGradient: [string, string];
  /** Dashboard / section cards — stronger visible gradient */
  panelGradient: [string, string, string];
  mutedGradient: [string, string];
  inputGradient: [string, string];
  glass: string;
  border: string;
  borderLight: string;
  borderFocus: string;
  success: string;
  warning: string;
  error: string;
  gradientStart: string;
  gradientMid: string;
  gradientEnd: string;
  heroGradient: [string, string, string];
  overlay: string;
  screenGradient: [string, string, string, string, string];
  meshAccent: string;
  orbTop: string;
  orbMid: string;
  orbBottom: string;
  statusBar: "light" | "dark";
  accentSoft: string;
  textOnHero: string;
  textOnHeroMuted: string;
};

export const lightColors: ThemeColors = {
  navy: "#0f2744",
  navyDark: "#0a1628",
  teal: "#008587",
  tealLight: "#12a8a0",
  tealDark: "#0d6b6d",
  cyan: "#0891b2",
  sky: "#0284c7",
  skyLight: "#dceef9",
  skyMuted: "#5c6b7a",
  white: "#ffffff",
  background: "#edf8f9",
  backgroundAlt: "#d8f0f5",
  surface: "#dceef9",
  surfaceMuted: "#d0ece8",
  card: "#e2f4fb",
  cardElevated: "#d8f3ee",
  cardGradient: ["#c8e4f4", "#b8e8dc"],
  surfaceGradient: ["#bfe0f2", "#aeddd4"],
  panelGradient: ["#d4ecf8", "#c0e8e2", "#a8ddd4"],
  mutedGradient: ["#c5e4f0", "#b5e4d8"],
  inputGradient: ["#ffffff", "#f8fcfd"],
  glass: "rgba(200, 228, 244, 0.92)",
  border: "#c5e8e4",
  borderLight: "rgba(197, 232, 228, 0.9)",
  borderFocus: "#008587",
  success: "#047857",
  warning: "#b45309",
  error: "#dc2626",
  gradientStart: "#0c4a6e",
  gradientMid: "#008587",
  gradientEnd: "#12a8a0",
  heroGradient: ["#0a1628", "#0c4a6e", "#008587"],
  overlay: "rgba(10,22,40,0.52)",
  screenGradient: ["#f5fcfd", "#edf8f9", "#e8f6f4", "#eef9f7", "#edf8f9"],
  meshAccent: "rgba(0,133,135,0.08)",
  orbTop: "#b8e8f0",
  orbMid: "#a7ede6",
  orbBottom: "#c2e8f8",
  statusBar: "dark",
  accentSoft: "rgba(0,133,135,0.14)",
  textOnHero: "#ffffff",
  textOnHeroMuted: "rgba(255,255,255,0.82)",
};

export const darkColors: ThemeColors = {
  navy: "#f1f5f9",
  navyDark: "#f8fafc",
  teal: "#2dd4bf",
  tealLight: "#5eead4",
  tealDark: "#14b8a6",
  cyan: "#22d3ee",
  sky: "#38bdf8",
  skyLight: "#1a2838",
  skyMuted: "#94a3b8",
  white: "#ffffff",
  background: "#070d16",
  backgroundAlt: "#0e1826",
  surface: "#121f2c",
  surfaceMuted: "#152532",
  card: "#131f2c",
  cardElevated: "#172a36",
  cardGradient: ["#1e3a4a", "#152532"],
  surfaceGradient: ["#1a3344", "#121f2c"],
  panelGradient: ["#1a3344", "#152532", "#0f2230"],
  mutedGradient: ["#152532", "#0e1826"],
  inputGradient: ["#1e3344", "#152532"],
  glass: "rgba(26, 46, 58, 0.88)",
  border: "#2a4550",
  borderLight: "rgba(42, 69, 80, 0.95)",
  borderFocus: "#2dd4bf",
  success: "#34d399",
  warning: "#fbbf24",
  error: "#f87171",
  gradientStart: "#0f766e",
  gradientMid: "#0d9488",
  gradientEnd: "#14b8a6",
  heroGradient: ["#070d16", "#0f2744", "#0d6b6d"],
  overlay: "rgba(0,0,0,0.62)",
  screenGradient: ["#070d16", "#0e1826", "#0c1520", "#0e1826", "#070d16"],
  meshAccent: "rgba(45,212,191,0.10)",
  orbTop: "#1a3344",
  orbMid: "#134e4a",
  orbBottom: "#1a2e3a",
  statusBar: "light",
  accentSoft: "rgba(45,212,191,0.14)",
  textOnHero: "#ffffff",
  textOnHeroMuted: "rgba(255,255,255,0.78)",
};

/** @deprecated Use useTheme().colors instead */
export const colors = lightColors;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  xxl: 28,
  full: 999,
};

export const fonts = {
  display: "Fraunces_700Bold",
  displayMedium: "Fraunces_600SemiBold",
  body: "DMSans_400Regular",
  bodyMedium: "DMSans_500Medium",
  bodyBold: "DMSans_700Bold",
};

export const typography = {
  hero: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    letterSpacing: -0.5,
  } satisfies TextStyle,
  title: {
    fontFamily: fonts.displayMedium,
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: -0.3,
  } satisfies TextStyle,
  section: {
    fontFamily: fonts.displayMedium,
    fontSize: 18,
    lineHeight: 24,
  } satisfies TextStyle,
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
  } satisfies TextStyle,
  caption: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 18,
  } satisfies TextStyle,
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: "uppercase" as const,
  } satisfies TextStyle,
};

export type ThemeShadows = {
  card: ViewStyle;
  elevated: ViewStyle;
  float: ViewStyle;
  glow: ViewStyle;
};

export function getShadows(isDark: boolean): ThemeShadows {
  const base = isDark ? "#000000" : "#0a1628";
  return {
    card: {
      shadowColor: base,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0.35 : 0.07,
      shadowRadius: 16,
      elevation: 3,
    },
    elevated: {
      shadowColor: base,
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: isDark ? 0.4 : 0.1,
      shadowRadius: 28,
      elevation: 6,
    },
    float: {
      shadowColor: isDark ? "#2dd4bf" : "#008587",
      shadowOffset: { width: 0, height: 14 },
      shadowOpacity: isDark ? 0.22 : 0.2,
      shadowRadius: 32,
      elevation: 10,
    },
    glow: {
      shadowColor: isDark ? "#2dd4bf" : "#008587",
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: isDark ? 0.35 : 0.25,
      shadowRadius: 20,
      elevation: 0,
    },
  };
}

/** @deprecated Use getShadows(isDark) via useTheme() */
export const shadow = getShadows(false);
