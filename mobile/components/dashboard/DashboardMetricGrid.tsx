import { StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { GlassCard } from "@/components/ui/GlassCard";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius, spacing } from "@/constants/theme";

type Metric = {
  icon: keyof typeof Ionicons.glyphMap;
  value: number | string;
  label: string;
  gradient: [string, string];
  onPress?: () => void;
};

type Props = { metrics: Metric[] };

const GRID_GAP = 10;
const CELL_HEIGHT = 112;
/** Matches horizontal padding on dashboard body (`spacing.lg` × 2). */
const BODY_HORIZONTAL_PAD = spacing.lg * 2;

export function DashboardMetricGrid({ metrics }: Props) {
  const { colors } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const cellWidth = (screenWidth - BODY_HORIZONTAL_PAD - GRID_GAP) / 2;

  return (
    <View style={styles.grid}>
      {metrics.map((m) => (
        <View key={m.label} style={{ width: cellWidth, height: CELL_HEIGHT }}>
          <GlassCard style={styles.cell} noPadding onPress={m.onPress}>
            <LinearGradient
              colors={[`${m.gradient[0]}18`, `${m.gradient[1]}08`]}
              style={styles.cellInner}
            >
              <View style={[styles.iconWrap, { backgroundColor: `${m.gradient[0]}22` }]}>
                <Ionicons name={m.icon} size={18} color={m.gradient[0]} />
              </View>
              <Text style={[styles.value, { color: colors.navy }]} numberOfLines={1}>
                {m.value}
              </Text>
              <Text style={[styles.label, { color: colors.skyMuted }]} numberOfLines={2}>
                {m.label}
              </Text>
            </LinearGradient>
          </GlassCard>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GRID_GAP,
    marginBottom: 20,
  },
  cell: {
    flex: 1,
    height: "100%",
  },
  cellInner: {
    flex: 1,
    padding: 16,
    borderRadius: radius.xl,
    justifyContent: "flex-start",
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  value: {
    fontFamily: fonts.display,
    fontSize: 26,
    lineHeight: 30,
    height: 30,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    lineHeight: 16,
    marginTop: 4,
    height: 32,
  },
});
