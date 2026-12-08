import { type ViewProps } from "react-native";
import { GradientSurface } from "@/components/ui/GradientSurface";

type Props = ViewProps & {
  onPress?: () => void;
  elevated?: boolean;
  variant?: "card" | "surface";
};

export function Card({ children, style, onPress, elevated, variant = "card", ...props }: Props) {
  return (
    <GradientSurface
      variant={variant}
      style={style}
      onPress={onPress}
      elevated={elevated}
      {...props}
    >
      {children}
    </GradientSurface>
  );
}
