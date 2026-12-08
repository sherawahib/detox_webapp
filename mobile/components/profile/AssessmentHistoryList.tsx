import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import type { AssessmentSummary } from "@/lib/api";
import { formatDateTime, getToxicLevelColor } from "@/lib/wellness";
import { fonts, radius } from "@/constants/theme";

type Props = {
  assessments: AssessmentSummary[];
};

export function AssessmentHistoryList({ assessments }: Props) {
  const { colors } = useTheme();

  if (assessments.length === 0) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.card, borderColor: colors.borderLight }]}>
        <Ionicons name="clipboard-outline" size={28} color={colors.skyMuted} />
        <Text style={[styles.emptyTitle, { color: colors.navy }]}>No tests yet</Text>
        <Text style={[styles.emptyBody, { color: colors.skyMuted }]}>
          Complete the detox assessment and your full results will appear here.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.list}>
      {assessments.map((item, index) => {
        const levelColor = getToxicLevelColor(item.toxicLevelPercent);
        return (
          <Pressable
            key={item.id}
            onPress={() =>
              router.push({ pathname: "/assessment/[id]", params: { id: item.id } })
            }
            style={({ pressed }) => [
              styles.row,
              { backgroundColor: colors.card, borderColor: colors.borderLight },
              pressed && styles.pressed,
            ]}
          >
            <View style={[styles.iconWrap, { backgroundColor: `${levelColor}22` }]}>
              <Ionicons name="analytics" size={20} color={levelColor} />
            </View>
            <View style={styles.copy}>
              <Text style={[styles.date, { color: colors.navy }]}>
                {formatDateTime(item.completedAt)}
              </Text>
              <Text style={[styles.meta, { color: colors.skyMuted }]}>
                {item.toxicLevelPercent.toFixed(1)}% · {item.toxicLevelLabel}
              </Text>
              <Text style={[styles.meta, { color: colors.teal }]}>
                Score {item.grandTotal}/{item.maxTotal} · Package {item.packageNumber}
              </Text>
            </View>
            {index === 0 && (
              <View style={[styles.latestBadge, { backgroundColor: `${colors.teal}18` }]}>
                <Text style={[styles.latestText, { color: colors.teal }]}>Latest</Text>
              </View>
            )}
            <Ionicons name="chevron-forward" size={18} color={colors.skyMuted} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  pressed: { opacity: 0.92 },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  copy: { flex: 1 },
  date: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  meta: {
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: 3,
  },
  latestBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  latestText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
  },
  empty: {
    alignItems: "center",
    padding: 24,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: 8,
  },
  emptyTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    marginTop: 4,
  },
  emptyBody: {
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 19,
  },
});
