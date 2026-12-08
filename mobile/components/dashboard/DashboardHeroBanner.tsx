import { Pressable, StyleSheet, Text, View } from "react-native";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { PhotoBanner } from "@/components/PhotoBanner";
import { useTheme } from "@/hooks/useTheme";
import { fonts, lightColors, radius, spacing } from "@/constants/theme";

/** Banner text always uses light-theme colors — dark text on the photo in every theme. */
const banner = lightColors;

type Props = {
  greeting: string;
  firstName: string;
  statusLabel: string;
  statusColor: string;
  initials: string;
  onProfilePress: () => void;
};

export function DashboardHeroBanner({
  greeting,
  firstName,
  statusLabel,
  statusColor,
  initials,
  onProfilePress,
}: Props) {
  const { shadows } = useTheme();

  return (
    <View style={[styles.wrap, shadows.float]}>
      <PhotoBanner variant="light" style={styles.image} imageStyle={styles.imageInner}>
        <View style={styles.content}>
          <View style={styles.topRow}>
            <View style={styles.leftBrand}>
              <Pressable
                onPress={onProfilePress}
                style={[
                  styles.avatar,
                  {
                    borderColor: banner.teal,
                    backgroundColor: "rgba(255,255,255,0.92)",
                  },
                ]}
              >
                <Text style={[styles.avatarText, { color: banner.teal }]}>{initials || "AA"}</Text>
              </Pressable>
              <View style={styles.brandChip}>
                <View style={[styles.brandDot, { backgroundColor: banner.teal }]} />
                <Text style={[styles.brandText, { color: banner.teal }]}>Health Challenge Test</Text>
              </View>
            </View>
            <DarkModeToggle />
          </View>

          <Text style={[styles.greeting, { color: banner.skyMuted }]}>{greeting}</Text>
          <Text style={[styles.name, { color: banner.navyDark }]}>{firstName}</Text>

          <View style={styles.statusRow}>
            <View style={[styles.liveDot, { backgroundColor: statusColor }]} />
            <Text style={[styles.statusText, { color: banner.navy }]}>{statusLabel}</Text>
          </View>

          <Text style={[styles.doctorCredit, { color: banner.skyMuted }]}>
            Your care team · Anonymous
          </Text>
        </View>
      </PhotoBanner>
    </View>
  );
}

const BANNER_HEIGHT = 248;

const styles = StyleSheet.create({
  wrap: {
    marginBottom: spacing.lg,
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
    overflow: "hidden",
  },
  image: {
    height: BANNER_HEIGHT,
    justifyContent: "flex-end",
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
    overflow: "hidden",
  },
  imageInner: {
    borderBottomLeftRadius: radius.xxl,
    borderBottomRightRadius: radius.xxl,
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    paddingTop: spacing.md,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: spacing.sm,
  },
  leftBrand: {
    alignItems: "flex-start",
    gap: 8,
    flex: 1,
  },
  brandChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
    backgroundColor: "rgba(255,255,255,0.85)",
    flexShrink: 1,
  },
  brandDot: { width: 6, height: 6, borderRadius: 3 },
  brandText: { fontFamily: fonts.bodyBold, fontSize: 10, letterSpacing: 0.6 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { fontFamily: fonts.bodyBold, fontSize: 15 },
  greeting: {
    fontFamily: fonts.body,
    fontSize: 14,
    textShadowColor: "rgba(255,255,255,0.9)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 32,
    lineHeight: 38,
    marginTop: 2,
    textShadowColor: "rgba(255,255,255,0.95)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 10 },
  liveDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 13,
    textShadowColor: "rgba(255,255,255,0.85)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  doctorCredit: {
    fontFamily: fonts.body,
    fontSize: 11,
    marginTop: 10,
    fontStyle: "italic",
    textShadowColor: "rgba(255,255,255,0.85)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
