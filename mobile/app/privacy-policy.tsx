import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { PhotoBanner } from "@/components/PhotoBanner";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius, spacing } from "@/constants/theme";

const SECTIONS = [
  {
    title: "Information we collect",
    body:
      "When you create an account, we collect your name, email address, and optional phone number. " +
      "When you complete the detox challenge, we store your questionnaire responses and wellness scores. " +
      "If you use the AI coach, we retain those interactions to improve your care experience.",
    // was: "If you book sessions or use the AI coach..." — re-enable when MOBILE_FEATURES.booking is true
  },
  {
    title: "How we use your data",
    body:
      "Your information is used to provide personalised detox recommendations, " +
      "progress tracking, and communication from Health Challenge Test clinic staff. We do not sell your personal " +
      "or health-related data to third parties.",
    // was: session booking — re-enable when MOBILE_FEATURES.booking is true
  },
  {
    title: "Health & wellness data",
    body:
      "Questionnaire results and wellness scores are treated as sensitive health information. " +
      "Access is limited to you and authorised Health Challenge Test practitioners involved in your care. " +
      "This app is not a substitute for professional medical advice.",
  },
  // Contacts & location — re-enable when MOBILE_FEATURES.location is true
  // {
  //   title: "Contacts & location",
  //   body:
  //     "Contact import is optional and only used if you choose to share referrals. Location data is " +
  //     "used solely to show clinic directions when you open the map feature. We do not track your " +
  //     "location in the background.",
  // },
  {
    title: "Contacts",
    body:
      "Contact import is optional and only used if you choose to share referrals. We do not access your contacts without your permission.",
  },
  {
    title: "Data storage & security",
    body:
      "Data is transmitted over encrypted connections and stored on secure servers. Authentication " +
      "tokens are kept in your device's secure storage. You may request deletion of your account " +
      "and associated data by contacting the clinic.",
  },
  {
    title: "Your rights",
    body:
      "You can access, update, or delete your profile from the app. You may withdraw consent for " +
      "optional features such as push notifications at any time in your device settings.",
  },
  {
    title: "Contact us",
    body:
      "For privacy questions or data requests, contact Health Challenge Test clinic through the details on our website.",
    // was: "or visit the Clinic Location section in this app" — re-enable when MOBILE_FEATURES.location is true
  },
];

export default function PrivacyPolicyScreen() {
  const { colors } = useTheme();

  return (
    <Screen scroll padded={false}>
      <PhotoBanner variant="auth" style={styles.banner}>
        <View style={styles.bannerNav}>
          <Pressable
            onPress={() => router.back()}
            style={[styles.backBtn, { backgroundColor: "rgba(255,255,255,0.18)", borderColor: "rgba(255,255,255,0.3)" }]}
          >
            <Ionicons name="arrow-back" size={20} color={colors.textOnHero} />
          </Pressable>
          <DarkModeToggle variant="onDark" />
        </View>
        <Text style={[styles.title, { color: colors.textOnHero }]}>Privacy Policy</Text>
        <Text style={[styles.updated, { color: colors.textOnHeroMuted }]}>Last updated: June 2026</Text>
      </PhotoBanner>

      <View style={styles.body}>
      <View style={[styles.intro, { backgroundColor: colors.card, borderColor: colors.borderLight }]}>
        <Ionicons name="shield-checkmark" size={28} color={colors.teal} />
        <Text style={[styles.introText, { color: colors.skyMuted }]}>
          Health Challenge Test is committed to protecting your privacy. This policy explains how we handle your
          personal and wellness information in the mobile app.
        </Text>
      </View>

      {SECTIONS.map((section) => (
        <View
          key={section.title}
          style={[styles.block, { backgroundColor: colors.card, borderColor: colors.borderLight }]}
        >
          <Text style={[styles.blockTitle, { color: colors.navy }]}>{section.title}</Text>
          <Text style={[styles.blockBody, { color: colors.skyMuted }]}>{section.body}</Text>
        </View>
      ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    marginBottom: spacing.md,
  },
  bannerNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: spacing.md,
  },
  body: {
    paddingHorizontal: spacing.lg,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    marginBottom: 6,
  },
  updated: {
    fontFamily: fonts.body,
    fontSize: 13,
  },
  intro: {
    flexDirection: "row",
    gap: 14,
    padding: 18,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: 12,
    alignItems: "flex-start",
  },
  introText: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
  },
  block: {
    padding: 18,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: 10,
  },
  blockTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    marginBottom: 8,
  },
  blockBody: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 22,
  },
});
