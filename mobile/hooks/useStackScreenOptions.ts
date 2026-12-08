import { createElement } from "react";
import type { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { useTheme } from "@/hooks/useTheme";
import { fonts } from "@/constants/theme";

export function useStackScreenOptions(title?: string): NativeStackNavigationOptions {
  const { colors } = useTheme();

  return {
    headerShown: true,
    title,
    headerStyle: { backgroundColor: colors.cardGradient[0] },
    headerTintColor: colors.navy,
    headerTitleStyle: {
      fontFamily: fonts.displayMedium,
      color: colors.navy,
    },
    headerShadowVisible: false,
    headerRight: () => createElement(DarkModeToggle),
    contentStyle: { backgroundColor: colors.background },
  };
}
