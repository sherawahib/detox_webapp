import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient as SvgGradient, Path, Stop } from "react-native-svg";
import { gradientColors } from "@/components/ui/GradientSurface";
import { useTheme } from "@/hooks/useTheme";
import { fonts } from "@/constants/theme";
import { getToxicLevelColor } from "@/lib/wellness";

type Point = { toxicLevelPercent: number; completedAt: string };

type Props = {
  history: Point[];
  height?: number;
};

export function ToxicTrendChart({ history, height = 120 }: Props) {
  const { colors } = useTheme();

  if (history.length < 2) {
    return (
      <LinearGradient
        colors={gradientColors("muted", colors)}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.empty, { height, borderColor: colors.borderLight }]}
      >
        <Text style={[styles.emptyText, { color: colors.skyMuted }]}>
          Complete 2+ assessments to see your trend
        </Text>
      </LinearGradient>
    );
  }

  const sorted = [...history].reverse();
  const width = 280;
  const padX = 8;
  const padY = 12;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;
  const max = Math.max(...sorted.map((p) => p.toxicLevelPercent), 100);
  const min = Math.min(...sorted.map((p) => p.toxicLevelPercent), 0);
  const range = Math.max(max - min, 10);

  const coords = sorted.map((p, i) => {
    const x = padX + (i / (sorted.length - 1)) * chartW;
    const y = padY + chartH - ((p.toxicLevelPercent - min) / range) * chartH;
    return { x, y, p };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? "M" : "L"} ${c.x} ${c.y}`).join(" ");
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${padY + chartH} L ${coords[0].x} ${padY + chartH} Z`;
  const latest = sorted[sorted.length - 1];
  const accent = getToxicLevelColor(latest.toxicLevelPercent);

  return (
    <View style={{ height }}>
      <Svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`}>
        <Defs>
          <SvgGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0%" stopColor={accent} stopOpacity={0.35} />
            <Stop offset="100%" stopColor={accent} stopOpacity={0.02} />
          </SvgGradient>
        </Defs>
        <Path d={areaPath} fill="url(#areaGrad)" />
        <Path d={linePath} stroke={accent} strokeWidth={2.5} fill="none" />
        {coords.map((c, i) => (
          <Circle
            key={i}
            cx={c.x}
            cy={c.y}
            r={4}
            fill={colors.card}
            stroke={accent}
            strokeWidth={2}
          />
        ))}
      </Svg>
      <View style={styles.labels}>
        {sorted.map((p, i) => (
          <Text key={i} style={[styles.label, { color: colors.skyMuted }]}>
            {Math.round(p.toxicLevelPercent)}%
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  emptyText: {
    fontFamily: fonts.body,
    fontSize: 12,
    textAlign: "center",
    padding: 16,
  },
  labels: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    marginTop: -4,
  },
  label: { fontFamily: fonts.bodyMedium, fontSize: 10 },
});
