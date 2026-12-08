import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius, spacing } from "@/constants/theme";

type Action = {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  subtitle: string;
  colors: [string, string];
  onPress: () => void;
};

type Props = { actions: Action[] };

const GRID_GAP = 10;
const CELL_HEIGHT = 118;
const BODY_HORIZONTAL_PAD = spacing.lg * 2;

export function DashboardQuickActions({ actions }: Props) {
  const { colors, shadows } = useTheme();
  const { width: screenWidth } = useWindowDimensions();
  const cellWidth = (screenWidth - BODY_HORIZONTAL_PAD - GRID_GAP) / 2;

  return (
    <View style={styles.wrap}>
      <Text style={[styles.heading, { color: colors.navy }]}>Quick actions</Text>
      <View style={styles.grid}>
        {actions.map((action) => (
          <Pressable
            key={action.label}
            onPress={action.onPress}
            style={({ pressed }) => [
              styles.cardOuter,
              shadows.card,
              { width: cellWidth, height: CELL_HEIGHT },
              pressed && styles.pressed,
            ]}
          >
            <LinearGradient
              colors={colors.surfaceGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.card, { borderColor: colors.borderLight }]}
            >
              <LinearGradient
                colors={action.colors}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconGrad}
              >
                <Ionicons name={action.icon} size={22} color="#ffffff" />
              </LinearGradient>
              <Text style={[styles.label, { color: colors.navy }]} numberOfLines={1}>
                {action.label}
              </Text>
              <Text style={[styles.sub, { color: colors.skyMuted }]} numberOfLines={2}>
                {action.subtitle}
              </Text>
            </LinearGradient>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  heading: {
    fontFamily: fonts.displayMedium,
    fontSize: 18,
    marginBottom: 12,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GRID_GAP,
  },
  cardOuter: {
    borderRadius: radius.lg,
    overflow: "hidden",
  },
  card: {
    flex: 1,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    justifyContent: "flex-start",
    overflow: "hidden",
  },
  pressed: { opacity: 0.92, transform: [{ scale: 0.98 }] },
  iconGrad: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  label: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    lineHeight: 18,
  },
  sub: {
    fontFamily: fonts.body,
    fontSize: 11,
    lineHeight: 15,
    marginTop: 3,
    height: 30,
  },
});
