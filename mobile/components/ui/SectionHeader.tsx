import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { PhotoBanner } from "@/components/PhotoBanner";
import { useTheme } from "@/hooks/useTheme";
import { fonts, spacing, typography } from "@/constants/theme";

type Props = {
  title: string;
  subtitle?: string;
  style?: ViewStyle;
  /** Full-width gradient banner with moon toggle (tab pages). */
  banner?: boolean;
};

export function SectionHeader({ title, subtitle, style }: Props) {
  const { colors } = useTheme();

  return (
    <View style={[styles.wrap, style]}>
      <Text style={[styles.title, { color: colors.navy }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.skyMuted }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

export function PageTitle({ title, subtitle, banner }: Props) {
  const { colors } = useTheme();

  if (banner) {
    return (
      <PhotoBanner variant="auth" style={styles.banner}>
        <View style={styles.bannerTop}>
          <View style={styles.bannerSpacer} />
          <DarkModeToggle variant="onDark" />
        </View>
        <Text style={[styles.bannerTitle, { color: colors.textOnHero }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.bannerSub, { color: colors.textOnHeroMuted }]}>{subtitle}</Text>
        ) : null}
      </PhotoBanner>
    );
  }

  return (
    <View style={styles.pageWrap}>
      <Text style={[styles.pageTitle, { color: colors.navy }]}>{title}</Text>
      {subtitle ? (
        <Text style={[styles.pageSub, { color: colors.skyMuted }]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

export function EyebrowLabel({ text }: { text: string }) {
  const { colors } = useTheme();
  return (
    <Text style={[typography.label, styles.eyebrow, { color: colors.teal }]}>{text}</Text>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 14, marginTop: 4 },
  title: {
    ...typography.section,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  pageWrap: { marginTop: 8, marginBottom: 20 },
  pageTitle: {
    ...typography.hero,
    fontSize: 28,
  },
  pageSub: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  banner: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xl,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: "hidden",
    marginBottom: spacing.md,
  },
  bannerTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: spacing.sm,
  },
  bannerSpacer: { flex: 1 },
  bannerTitle: {
    ...typography.hero,
    fontSize: 28,
  },
  bannerSub: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  eyebrow: { marginBottom: 6 },
});
