import { useThemeStore } from "@/lib/theme-store";
import { getShadows } from "@/constants/theme";

export function useTheme() {
  const isDark = useThemeStore((s) => s.isDark);
  const colors = useThemeStore((s) => s.colors);
  const hydrated = useThemeStore((s) => s.hydrated);
  const setDark = useThemeStore((s) => s.setDark);
  const toggleDark = useThemeStore((s) => s.toggleDark);
  const restore = useThemeStore((s) => s.restore);
  const shadows = getShadows(isDark);

  return { isDark, colors, shadows, hydrated, setDark, toggleDark, restore };
}
