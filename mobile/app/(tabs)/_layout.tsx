import { Redirect, Tabs } from "expo-router";
import { PremiumTabBar } from "@/components/navigation/PremiumTabBar";
import { useAuth } from "@/lib/auth-store";
import { MOBILE_FEATURES } from "@/lib/feature-flags";

export default function TabsLayout() {
  const patient = useAuth((s) => s.patient);

  if (!patient) {
    return <Redirect href="/intro" />;
  }

  return (
    <Tabs
      tabBar={(props) => <PremiumTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Home" }} />
      {/* Booking hidden for now */}
      <Tabs.Screen
        name="book"
        options={{ title: "Book", href: MOBILE_FEATURES.booking ? undefined : null }}
      />
      <Tabs.Screen name="challenge" options={{ title: "Detox" }} />
      <Tabs.Screen name="history" options={{ title: "History" }} />
      <Tabs.Screen name="chat" options={{ title: "AI Coach" }} />
      <Tabs.Screen name="settings" options={{ title: "Account" }} />
    </Tabs>
  );
}
