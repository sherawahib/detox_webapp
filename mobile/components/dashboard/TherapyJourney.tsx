import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius } from "@/constants/theme";

type Props = {
  completed: number;
  total: number;
  packageNumber?: number;
};

export function TherapyJourney({ completed, total, packageNumber }: Props) {
  const { colors } = useTheme();
  const goal = total || 1;
  const pct = Math.min(100, (completed / goal) * 100);

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.navy }]}>Therapy journey</Text>
        {packageNumber ? (
          <Text style={[styles.badge, { color: colors.teal, backgroundColor: colors.accentSoft }]}>
            Package {packageNumber}
          </Text>
        ) : null}
      </View>
      <Text style={[styles.sub, { color: colors.skyMuted }]}>
        {completed} of {goal} sessions completed
      </Text>
      <View style={[styles.track, { backgroundColor: colors.accentSoft }]}>
        <LinearGradient
          colors={colors.heroGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${pct}%` }]}
        />
      </View>
      <View style={styles.steps}>
        {Array.from({ length: Math.min(goal, 8) }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.step,
              { backgroundColor: colors.border },
              i < completed && { backgroundColor: colors.teal },
            ]}
          />
        ))}
        {goal > 8 ? (
          <Text style={[styles.more, { color: colors.skyMuted }]}>+{goal - 8}</Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontFamily: fonts.displayMedium, fontSize: 16 },
  badge: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  sub: { fontFamily: fonts.body, fontSize: 13 },
  track: {
    height: 10,
    borderRadius: radius.full,
    overflow: "hidden",
    marginTop: 4,
  },
  fill: { height: "100%", borderRadius: radius.full },
  steps: { flexDirection: "row", gap: 6, marginTop: 10, alignItems: "center" },
  step: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    maxWidth: 28,
  },
  more: { fontFamily: fonts.body, fontSize: 11 },
});
