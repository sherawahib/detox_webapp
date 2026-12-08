import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/hooks/useTheme";
import type { AssessmentResults, AssessmentSummary } from "@/lib/api";
import { formatDateTime, getToxicLevelColor } from "@/lib/wellness";
import { ProductRecommendations } from "@/components/results/ProductRecommendations";
import { fonts, radius, spacing } from "@/constants/theme";

type Props = {
  assessment: AssessmentSummary;
  results: AssessmentResults;
};

export function AssessmentResultDetail({ assessment, results }: Props) {
  const { colors } = useTheme();
  const [expanded, setExpanded] = useState<string | null>(
    results.answerDetails?.[0]?.categoryId ?? null,
  );
  const levelColor = getToxicLevelColor(assessment.toxicLevelPercent);

  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={[colors.navyDark, colors.gradientStart, colors.teal]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.hero}
      >
        <Text style={styles.heroEyebrow}>Detox assessment</Text>
        <Text style={styles.heroTitle}>{assessment.toxicLevelPercent.toFixed(1)}%</Text>
        <Text style={styles.heroLabel}>{assessment.toxicLevelLabel}</Text>
        <Text style={styles.heroMeta}>{formatDateTime(assessment.completedAt)}</Text>
        <Text style={styles.heroPkg}>
          Package {assessment.packageNumber} · {assessment.packageSessions} sessions
        </Text>
      </LinearGradient>

      <View style={styles.kpiRow}>
        <View style={[styles.kpi, { backgroundColor: colors.card, borderColor: colors.borderLight }]}>
          <Text style={[styles.kpiLabel, { color: colors.teal }]}>Grand total</Text>
          <Text style={[styles.kpiValue, { color: colors.navy }]}>
            {assessment.grandTotal}
            <Text style={[styles.kpiMax, { color: colors.skyMuted }]}>/{assessment.maxTotal}</Text>
          </Text>
        </View>
        <View style={[styles.kpi, { backgroundColor: colors.card, borderColor: colors.borderLight }]}>
          <Text style={[styles.kpiLabel, { color: colors.teal }]}>Toxic load</Text>
          <Text style={[styles.kpiValue, { color: levelColor }]}>
            {assessment.toxicLevelPercent.toFixed(1)}%
          </Text>
        </View>
      </View>

      <View style={[styles.sectionCard, { backgroundColor: colors.card, borderColor: colors.borderLight }]}>
        <ProductRecommendations
          categories={results.categories.map((c) => ({
            categoryId: c.categoryId,
            name: c.name,
            percent: c.percent,
          }))}
          compact
        />
      </View>

      <Text style={[styles.sectionTitle, { color: colors.navy }]}>Category breakdown</Text>
      {results.categories.map((cat) => (
        <View
          key={cat.categoryId}
          style={[styles.catCard, { backgroundColor: colors.card, borderColor: colors.borderLight }]}
        >
          <View style={styles.catHeader}>
            <Text style={[styles.catName, { color: colors.navy }]}>{cat.name}</Text>
            <Text style={[styles.catScore, { color: colors.teal }]}>
              {cat.score}/{cat.maxScore}
            </Text>
          </View>
          <View style={[styles.barTrack, { backgroundColor: colors.borderLight }]}>
            <View
              style={[
                styles.barFill,
                {
                  width: `${Math.min(100, cat.percent)}%`,
                  backgroundColor: getToxicLevelColor(cat.percent),
                },
              ]}
            />
          </View>
          <Text style={[styles.catPct, { color: colors.skyMuted }]}>
            {cat.percent.toFixed(1)}% of category max
          </Text>
        </View>
      ))}

      {results.answerDetails && results.answerDetails.length > 0 && (
        <>
          <Text style={[styles.sectionTitle, { color: colors.navy }]}>Full answer record</Text>
          <Text style={[styles.sectionSub, { color: colors.skyMuted }]}>
            Every question and response from this test
          </Text>

          {results.answerDetails.map((cat) => {
            const isOpen = expanded === cat.categoryId;
            return (
              <View
                key={cat.categoryId}
                style={[styles.detailCard, { backgroundColor: colors.card, borderColor: colors.borderLight }]}
              >
                <Pressable
                  onPress={() => setExpanded(isOpen ? null : cat.categoryId)}
                  style={styles.detailHeader}
                >
                  <Text style={[styles.detailTitle, { color: colors.navy }]}>{cat.name}</Text>
                  <Ionicons
                    name={isOpen ? "chevron-up" : "chevron-down"}
                    size={18}
                    color={colors.skyMuted}
                  />
                </Pressable>

                {isOpen &&
                  cat.questions.map((q) => (
                    <View
                      key={q.questionId}
                      style={[styles.qRow, { borderTopColor: colors.borderLight }]}
                    >
                      <Text style={[styles.qText, { color: colors.navy }]}>{q.text}</Text>
                      <View style={[styles.answerPill, { backgroundColor: `${colors.teal}18` }]}>
                        <Text style={[styles.answerText, { color: colors.teal }]}>
                          {q.scoreLabel} ({q.score})
                        </Text>
                      </View>
                    </View>
                  ))}
              </View>
            );
          })}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.md },
  hero: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: "center",
  },
  heroEyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: "rgba(255,255,255,0.8)",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  heroTitle: {
    fontFamily: fonts.display,
    fontSize: 48,
    color: "#fff",
    marginTop: 8,
  },
  heroLabel: {
    fontFamily: fonts.bodyMedium,
    fontSize: 16,
    color: "#fff",
    textAlign: "center",
  },
  heroMeta: {
    fontFamily: fonts.body,
    fontSize: 13,
    color: "rgba(255,255,255,0.88)",
    marginTop: 10,
    textAlign: "center",
  },
  heroPkg: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
    color: "rgba(255,255,255,0.95)",
    marginTop: 6,
  },
  kpiRow: { flexDirection: "row", gap: 10 },
  kpi: {
    flex: 1,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 16,
  },
  kpiLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  kpiValue: {
    fontFamily: fonts.display,
    fontSize: 28,
    marginTop: 6,
  },
  kpiMax: {
    fontFamily: fonts.body,
    fontSize: 16,
  },
  sectionTitle: {
    fontFamily: fonts.displayMedium,
    fontSize: 20,
    marginTop: 4,
  },
  sectionCard: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.md,
  },
  sectionSub: {
    fontFamily: fonts.body,
    fontSize: 13,
    marginBottom: 4,
  },
  catCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 14,
    marginBottom: 8,
  },
  catHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  catName: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
  },
  catScore: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  barTrack: {
    height: 8,
    borderRadius: 4,
    marginTop: 10,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 4,
  },
  catPct: {
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: 6,
  },
  detailCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: 8,
    overflow: "hidden",
  },
  detailHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 14,
  },
  detailTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
  },
  qRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    gap: 8,
  },
  qText: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 20,
  },
  answerPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  answerText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
});
