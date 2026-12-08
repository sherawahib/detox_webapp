import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { useTheme } from "@/hooks/useTheme";
import type { DietPlanPayload } from "@/lib/api";
import type { ThemeColors } from "@/constants/theme";
import { fonts, spacing } from "@/constants/theme";

type Props = {
  data: DietPlanPayload;
};

export function DietPlanView({ data }: Props) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { plan, assessment, customizedAt } = data;

  return (
    <View style={styles.root}>
      <Card style={styles.hero}>
        <Text style={styles.heroEmoji}>🥗</Text>
        <Text style={styles.eyebrow}>
          {customizedAt ? "Personalized by care team" : "Suggested after your result"}
        </Text>
        <Text style={styles.title}>{plan.title}</Text>
        <Text style={styles.summary}>{plan.summary}</Text>
        <Text style={styles.meta}>
          {assessment.toxicLevelLabel} toxic load ·{" "}
          {assessment.toxicLevelPercent.toFixed(1)}% · Package{" "}
          {assessment.packageNumber}
        </Text>
      </Card>

      {plan.doctorNotes ? (
        <Card style={styles.notesCard}>
          <Text style={styles.sectionTitle}>From your care team</Text>
          <Text style={styles.body}>{plan.doctorNotes}</Text>
        </Card>
      ) : null}

      <Card>
        <Text style={styles.sectionTitle}>Eat more of</Text>
        {plan.eat.map((item) => (
          <View key={item.name} style={styles.foodRow}>
            <Text style={styles.foodIcon}>{item.icon}</Text>
            <View style={styles.foodCopy}>
              <Text style={styles.foodName}>{item.name}</Text>
              <Text style={styles.foodBenefit}>{item.benefit}</Text>
            </View>
          </View>
        ))}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Reduce or avoid</Text>
        {plan.avoid.map((item) => (
          <Text key={item} style={styles.bullet}>
            ✕ {item}
          </Text>
        ))}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Hydration</Text>
        {plan.hydration.map((item) => (
          <Text key={item} style={styles.bullet}>
            💧 {item}
          </Text>
        ))}
      </Card>

      <Card>
        <Text style={styles.sectionTitle}>Daily wellness tips</Text>
        {plan.dailyTips.map((tip, index) => (
          <View key={tip} style={styles.tipRow}>
            <View style={styles.tipBadge}>
              <Text style={styles.tipBadgeText}>{index + 1}</Text>
            </View>
            <Text style={styles.tipText}>{tip}</Text>
          </View>
        ))}
      </Card>

      <Text style={styles.disclaimer}>
        Diet suggestions are educational and do not replace care from your clinical team.
      </Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: { gap: spacing.md, paddingBottom: spacing.xl },
    hero: {
      alignItems: "flex-start",
      backgroundColor: colors.accentSoft,
    },
    heroEmoji: { fontSize: 36, marginBottom: 8 },
    eyebrow: {
      fontFamily: fonts.bodyBold,
      fontSize: 11,
      color: colors.teal,
      textTransform: "uppercase",
      letterSpacing: 0.8,
      marginBottom: 6,
    },
    title: {
      fontFamily: fonts.displayMedium,
      fontSize: 22,
      color: colors.navy,
      marginBottom: 8,
    },
    summary: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 21,
      color: colors.navy,
      marginBottom: 10,
    },
    meta: {
      fontFamily: fonts.bodyMedium,
      fontSize: 12,
      color: colors.skyMuted,
    },
    notesCard: {
      borderWidth: 1,
      borderColor: `${colors.teal}44`,
    },
    sectionTitle: {
      fontFamily: fonts.displayMedium,
      fontSize: 17,
      color: colors.navy,
      marginBottom: 12,
    },
    body: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 21,
      color: colors.navy,
    },
    foodRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 12,
      padding: 10,
      borderRadius: 12,
      backgroundColor: colors.accentSoft,
    },
    foodIcon: { fontSize: 24 },
    foodCopy: { flex: 1 },
    foodName: {
      fontFamily: fonts.bodyBold,
      fontSize: 14,
      color: colors.navy,
    },
    foodBenefit: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.skyMuted,
      marginTop: 2,
    },
    bullet: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 22,
      color: colors.navy,
      marginBottom: 6,
    },
    tipRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 10,
      alignItems: "flex-start",
    },
    tipBadge: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: colors.teal,
      alignItems: "center",
      justifyContent: "center",
    },
    tipBadgeText: {
      fontFamily: fonts.bodyBold,
      fontSize: 12,
      color: "#fff",
    },
    tipText: {
      flex: 1,
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 20,
      color: colors.navy,
    },
    disclaimer: {
      fontFamily: fonts.body,
      fontSize: 12,
      lineHeight: 18,
      color: colors.skyMuted,
      textAlign: "center",
      marginTop: 4,
    },
  });
}
