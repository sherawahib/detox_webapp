import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { GlowingToxicPercent } from "@/components/dashboard/GlowingToxicPercent";
import { useTheme } from "@/hooks/useTheme";
import { getToxicLevelColor, isToxicUrgent } from "@/lib/wellness";
import { fonts } from "@/constants/theme";

type Props = {
  percent: number;
  label: string;
  subtitle?: string;
  size?: number;
};

export function WellnessRing({ percent, label, subtitle, size = 148 }: Props) {
  const { colors, isDark } = useTheme();
  const elevated = isToxicUrgent(percent);
  const ringColor = elevated ? getToxicLevelColor(percent) : colors.teal;

  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (Math.min(100, Math.max(0, percent)) / 100) * c;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={isDark ? colors.border : "rgba(186,230,253,0.9)"}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={ringColor}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>

      <LinearGradient
        colors={isDark ? colors.surfaceGradient : colors.cardGradient}
        style={[
          styles.center,
          {
            width: size - 36,
            height: size - 36,
            borderRadius: (size - 36) / 2,
            borderColor: colors.borderLight,
          },
        ]}
      >
        <GlowingToxicPercent
          percent={percent}
          textStyle={[styles.percent, !elevated && { color: colors.navy }]}
        />
        <Text style={[styles.label, { color: ringColor }]} numberOfLines={1}>
          {label}
        </Text>
        {subtitle ? (
          <Text style={[styles.sub, { color: colors.skyMuted }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: "center", justifyContent: "center" },
  center: {
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  percent: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 36,
  },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginTop: 2,
    maxWidth: 90,
    textAlign: "center",
  },
  sub: {
    fontFamily: fonts.body,
    fontSize: 10,
    marginTop: 2,
    maxWidth: 96,
    textAlign: "center",
  },
});
