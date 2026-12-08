import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius } from "@/constants/theme";
import { getToxicLevelColor } from "@/lib/wellness";

type Cat = { name: string; percent: number };

type Props = {
  categories: Cat[];
  maxItems?: number;
};

export function CategoryBreakdown({ categories, maxItems = 5 }: Props) {
  const { colors } = useTheme();
  const items = categories.slice(0, maxItems);

  if (items.length === 0) {
    return (
      <Text style={[styles.empty, { color: colors.skyMuted }]}>
        Category scores appear after your first detox challenge.
      </Text>
    );
  }

  return (
    <View style={styles.wrap}>
      {items.map((cat) => {
        const color = getToxicLevelColor(cat.percent);
        return (
          <View key={cat.name} style={styles.row}>
            <View style={styles.labelRow}>
              <Text style={[styles.name, { color: colors.navy }]} numberOfLines={1}>
                {cat.name}
              </Text>
              <Text style={[styles.pct, { color }]}>{Math.round(cat.percent)}%</Text>
            </View>
            <View style={[styles.track, { backgroundColor: colors.accentSoft }]}>
              <View
                style={[
                  styles.fill,
                  { width: `${Math.min(100, cat.percent)}%`, backgroundColor: color },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  empty: { fontFamily: fonts.body, fontSize: 13, lineHeight: 20 },
  row: { gap: 6 },
  labelRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  name: { fontFamily: fonts.bodyMedium, fontSize: 13, flex: 1, marginRight: 8 },
  pct: { fontFamily: fonts.bodyBold, fontSize: 13 },
  track: {
    height: 8,
    borderRadius: radius.full,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: radius.full },
});
