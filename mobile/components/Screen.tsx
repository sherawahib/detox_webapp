import { LinearGradient } from "expo-linear-gradient";
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { FloatingOrbs } from "@/components/FloatingOrbs";
import { useTheme } from "@/hooks/useTheme";

type Props = ViewProps & {
  scroll?: boolean;
  padded?: boolean;
  inTabs?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
};

export function Screen({
  children,
  scroll,
  padded = true,
  inTabs = false,
  refreshing,
  onRefresh,
  style,
  ...props
}: Props) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const tabBarClearance = inTabs ? 108 + Math.max(insets.bottom, 8) : 0;
  const bottomPad = inTabs ? tabBarClearance : 32;

  const containerStyle: StyleProp<ViewStyle> = [
    padded && styles.padded,
    { paddingBottom: bottomPad },
    style,
  ];

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <LinearGradient
        colors={colors.screenGradient}
        locations={[0, 0.25, 0.5, 0.75, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.meshLine, { backgroundColor: colors.meshAccent }]} />
      <FloatingOrbs />

      <SafeAreaView style={styles.flex} edges={["top", "left", "right"]}>
        {scroll ? (
          <ScrollView
            contentContainerStyle={[
              styles.scrollContent,
              padded && styles.padded,
              { paddingBottom: bottomPad },
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={
              onRefresh ? (
                <RefreshControl
                  refreshing={refreshing ?? false}
                  onRefresh={onRefresh}
                  tintColor={colors.teal}
                />
              ) : undefined
            }
          >
            <View style={containerStyle} {...props}>
              {children}
            </View>
          </ScrollView>
        ) : (
          <View style={[styles.flex, containerStyle]} {...props}>
            {children}
          </View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  padded: { paddingHorizontal: 20 },
  scrollContent: { flexGrow: 1 },
  meshLine: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 1,
    opacity: 0.9,
  },
});
