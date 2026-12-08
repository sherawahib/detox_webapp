import {
  DMSans_400Regular,
  DMSans_500Medium,
  DMSans_700Bold,
} from "@expo-google-fonts/dm-sans";
import {
  Fraunces_600SemiBold,
  Fraunces_700Bold,
} from "@expo-google-fonts/fraunces";
import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, Platform, View } from "react-native";
// import { SessionReminderSetup } from "@/components/SessionReminderSetup";
import { useTheme } from "@/hooks/useTheme";
import { useCartStore } from "@/lib/cart-store";
// import { useReminderStore } from "@/lib/reminder-store";

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_700Bold,
    Fraunces_600SemiBold,
    Fraunces_700Bold,
    ...Ionicons.font,
  });
  const [fontsTimedOut, setFontsTimedOut] = useState(false);
  const { colors, restore } = useTheme();
  const restoreCart = useCartStore((s) => s.restore);
  // const restoreReminders = useReminderStore((s) => s.restore);

  useEffect(() => {
    restore();
    restoreCart();
    // restoreReminders(); // re-enable with SessionReminderSetup
  }, [restore, restoreCart]);

  useEffect(() => {
    if (fontsLoaded || Platform.OS !== "web") return;
    const timer = setTimeout(() => setFontsTimedOut(true), 4000);
    return () => clearTimeout(timer);
  }, [fontsLoaded]);

  if (!fontsLoaded && !fontsTimedOut) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.teal} />
      </View>
    );
  }

  return (
    <>
      {/* Session reminders — re-enable when MOBILE_FEATURES.booking is true
      <SessionReminderSetup />
      */}
      <StatusBar style={colors.statusBar} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
          animation: "slide_from_right",
        }}
      />
    </>
  );
}
