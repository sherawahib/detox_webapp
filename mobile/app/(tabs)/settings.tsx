import { router, type Href } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { Screen } from "@/components/Screen";
import { SettingsNavRow, SettingsSection } from "@/components/settings/SettingsRow";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageTitle } from "@/components/ui/SectionHeader";
import { useTheme } from "@/hooks/useTheme";
import { useAuth } from "@/lib/auth-store";
// import { useReminderStore } from "@/lib/reminder-store";
// import { registerForPushNotifications } from "@/lib/notifications";
import { fonts } from "@/constants/theme";
// import { MOBILE_FEATURES } from "@/lib/feature-flags";

export default function SettingsScreen() {
  const patient = useAuth((s) => s.patient);
  const logout = useAuth((s) => s.logout);
  const { colors } = useTheme();
  // const remindersEnabled = useReminderStore((s) => s.enabled);
  // const setRemindersEnabled = useReminderStore((s) => s.setEnabled);

  // async function handleRemindersToggle(value: boolean) {
  //   if (value) {
  //     await registerForPushNotifications();
  //   }
  //   await setRemindersEnabled(value);
  // }

  async function handleLogout() {
    await logout();
    router.replace("/intro");
  }

  return (
    <Screen scroll inTabs padded={false}>
      <PageTitle
        banner
        title="Settings"
        subtitle="Account, preferences, and quick links"
      />

      <View style={styles.body}>
      <Card>
        <Text style={[styles.label, { color: colors.teal }]}>Account</Text>
        <Text style={[styles.value, { color: colors.navy }]}>
          {patient?.firstName} {patient?.lastName}
        </Text>
        <Text style={[styles.meta, { color: colors.skyMuted }]}>{patient?.email}</Text>
      </Card>

      {/* PREFERENCES — session reminders re-enable when MOBILE_FEATURES.booking is true */}

      <SettingsSection title="LEGAL">
        <SettingsNavRow
          icon="shield-checkmark-outline"
          label="Privacy Policy"
          subtitle="How we collect and use your data"
          onPress={() => router.push("/privacy-policy")}
        />
      </SettingsSection>

      <SettingsSection title="ADMIN">
        <SettingsNavRow
          icon="shield-outline"
          label="Admin Portal"
          subtitle="Separate login for authorized administrators"
          onPress={() => router.push("/admin-login" as Href)}
        />
      </SettingsSection>

      <SettingsSection title="QUICK LINKS">
        <SettingsNavRow
          icon="nutrition-outline"
          label="My Diet Plan"
          subtitle="Live detox nutrition based on your toxic load"
          onPress={() => router.push("/diet-plan")}
        />
        <SettingsNavRow
          icon="cart-outline"
          label="Wellness Products"
          subtitle="Top 3 picks from your test, cart & purchase history"
          onPress={() => router.push("/products")}
        />
        <SettingsNavRow
          icon="medical-outline"
          label="Message care team"
          subtitle="Ask the care team about results, detox, and next steps"
          onPress={() => router.push("/doctor-messages")}
        />
        <SettingsNavRow
          icon="sparkles-outline"
          label="AI Coach"
          subtitle="Ask about detox, diet, and wellness"
          onPress={() => router.push("/(tabs)/chat")}
        />
        <SettingsNavRow
          icon="receipt-outline"
          label="My Invoices"
          subtitle="View bills, report payment, track paid status"
          onPress={() => router.push("/invoices")}
        />
        <SettingsNavRow
          icon="document-text-outline"
          label="Result History"
          subtitle="View all saved assessments and detailed results"
          onPress={() => router.push("/(tabs)/history")}
        />
        <SettingsNavRow
          icon="person-outline"
          label="Edit Profile"
          onPress={() => router.push("/profile")}
        />
        {/* Clinic location — re-enable when MOBILE_FEATURES.location is true
        <SettingsNavRow
          icon="location-outline"
          label="Clinic Location"
          onPress={() => router.push("/location")}
        />
        */}
        <SettingsNavRow
          icon="people-outline"
          label="Import Contacts"
          onPress={() => router.push("/contacts")}
        />
      </SettingsSection>

      <Button title="Sign Out" variant="ghost" onPress={handleLogout} style={{ marginTop: 28 }} />

      <Text style={[styles.version, { color: colors.skyMuted }]}>Health Challenge Test v1.0.0</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: {
    paddingHorizontal: 20,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    marginTop: 16,
    marginBottom: 20,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  value: {
    fontFamily: fonts.bodyBold,
    fontSize: 18,
    marginTop: 4,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: 14,
    marginTop: 4,
  },
  version: {
    fontFamily: fonts.body,
    textAlign: "center",
    fontSize: 12,
    marginTop: 32,
  },
});
