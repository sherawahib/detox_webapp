import { Text, type StyleProp, type TextStyle, type ViewStyle } from "react-native";
import { getToxicLevelColor } from "@/lib/wellness";

type Props = {
  percent: number;
  style?: ViewStyle;
  textStyle?: StyleProp<TextStyle>;
};

export function GlowingToxicPercent({ percent, style, textStyle }: Props) {
  const color = getToxicLevelColor(percent);
  const label = `${Math.round(percent)}%`;

  return (
    <Text style={[textStyle, { color }, style]}>{label}</Text>
  );
}