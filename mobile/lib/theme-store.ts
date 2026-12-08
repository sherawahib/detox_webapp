import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { darkColors, lightColors, type ThemeColors } from "@/constants/theme";

const THEME_KEY = "acuactiv_dark_mode";

interface ThemeState {
  isDark: boolean;
  hydrated: boolean;
  colors: ThemeColors;
  setDark: (value: boolean) => Promise<void>;
  toggleDark: () => Promise<void>;
  restore: () => Promise<void>;
}

async function persistDark(value: boolean) {
  await AsyncStorage.setItem(THEME_KEY, value ? "1" : "0");
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  isDark: false,
  hydrated: false,
  colors: lightColors,

  setDark: async (value) => {
    await persistDark(value);
    set({ isDark: value, colors: value ? darkColors : lightColors });
  },

  toggleDark: async () => {
    await get().setDark(!get().isDark);
  },

  restore: async () => {
    try {
      const stored = await AsyncStorage.getItem(THEME_KEY);
      const isDark = stored === "1";
      set({ isDark, colors: isDark ? darkColors : lightColors, hydrated: true });
    } catch {
      set({ hydrated: true });
    }
  },
}));
