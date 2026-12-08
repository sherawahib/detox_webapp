import { router } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { CategoryBreakdown } from "@/components/dashboard/CategoryBreakdown";
import { DashboardHeroBanner } from "@/components/dashboard/DashboardHeroBanner";
import { DashboardQuickActions } from "@/components/dashboard/DashboardQuickActions";
import { TherapyJourney } from "@/components/dashboard/TherapyJourney";
import { ProductRecommendations } from "@/components/results/ProductRecommendations";
import { ToxicTrendChart } from "@/components/dashboard/ToxicTrendChart";
import { Screen } from "@/components/Screen";
import { ApiConnectionBanner } from "@/components/ApiConnectionBanner";
import { GlassCard } from "@/components/ui/GlassCard";
import { WellnessRing } from "@/components/WellnessRing";
import { useAuth } from "@/lib/auth-store";
import { api, type DashboardData } from "@/lib/api";
import { checkApiConnection, formatApiError } from "@/lib/api-health";
import { useTheme } from "@/hooks/useTheme";
import {
  formatRelativeDate,
  formatSessionDateShort,
  getTimeGreeting,
  getToxicLevelColor,
  getToxicLevelShort,
} from "@/lib/wellness";
import type { ThemeColors } from "@/constants/theme";
import { fonts, radius, spacing } from "@/constants/theme";
import { MOBILE_FEATURES } from "@/lib/feature-flags";

function LevelPill({ percent }: { percent: number }) {
  const levelColor = getToxicLevelColor(percent);
  return (
    <View
      style={{
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: radius.full,
        backgroundColor: `${levelColor}18`,
      }}
    >
      <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: levelColor }}>
        {getToxicLevelShort(percent)}
      </Text>
    </View>
  );
}

export default function DashboardScreen() {
  const { colors, shadows } = useTheme();
  const styles = useMemo(() => createDashboardStyles(colors), [colors]);

  const patient = useAuth((s) => s.patient);
  const [data, setData] = useState<DashboardData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [apiUrl, setApiUrl] = useState<string | null>(null);
  const [triedUrls, setTriedUrls] = useState<string[] | null>(null);

  const load = useCallback(async (forceReconnect = false) => {
    setLoadError(null);
    const health = await checkApiConnection(forceReconnect);
    setApiUrl(health.apiUrl);
    setTriedUrls(health.triedUrls ?? null);
    if (!health.ok) {
      setLoadError(health.message);
      return;
    }
    try {
      setData(await api.dashboard());
    } catch (e) {
      setLoadError(formatApiError(e));
    }
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await load(true);
    setRefreshing(false);
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      load(false);
    }, [load]),
  );

  const initials = `${patient?.firstName?.[0] ?? ""}${patient?.lastName?.[0] ?? ""}`.toUpperCase();
  const latest = data?.latestAssessment;
  const hasScore = Boolean(latest);
  const toxicPercent = latest?.toxicLevelPercent ?? 0;
  const levelColor = latest ? getToxicLevelColor(toxicPercent) : colors.teal;
  const packageSessions = latest?.packageSessions ?? 0;
  const journeyTotal = packageSessions || Math.max(data?.upcomingSessions.length ?? 0, 1);
  const insights = buildInsights(data, colors);
  const focusAction = buildFocusAction(data);

  const quickActions = useMemo(
    () => [
      {
        icon: "clipboard-outline" as const,
        label: "Detox test",
        subtitle: "63-question assessment",
        colors: [colors.teal, colors.tealLight] as [string, string],
        onPress: () => router.push("/(tabs)/challenge/assessment"),
      },
      {
        icon: "nutrition-outline" as const,
        label: "Diet plan",
        subtitle: "Live plan from your results",
        colors: [colors.success, colors.tealLight] as [string, string],
        onPress: () => router.push("/diet-plan"),
      },
      {
        icon: "medical-outline" as const,
        label: "Message care team",
        subtitle: "Ask about results & detox",
        colors: [colors.gradientStart, colors.cyan] as [string, string],
        onPress: () => router.push("/doctor-messages"),
      },
      // Booking hidden for now — re-enable when MOBILE_FEATURES.booking is true
      // {
      //   icon: "calendar-outline" as const,
      //   label: "Book session",
      //   subtitle: "Schedule therapy",
      //   colors: [colors.sky, colors.cyan] as [string, string],
      //   onPress: () => router.push("/(tabs)/book"),
      // },
      {
        icon: "sparkles-outline" as const,
        label: "AI coach",
        subtitle: "Wellness guidance",
        colors: [colors.cyan, colors.tealLight] as [string, string],
        onPress: () => router.push("/(tabs)/chat"),
      },
      // Location hidden for now — re-enable when MOBILE_FEATURES.location is true
      // {
      //   icon: "location-outline" as const,
      //   label: "Clinic",
      //   subtitle: "Directions & hours",
      //   colors: [colors.gradientStart, colors.teal] as [string, string],
      //   onPress: () => router.push("/location"),
      // },
      {
        icon: "receipt-outline" as const,
        label: "Invoices",
        subtitle: "Bills & payments",
        colors: [colors.warning, "#d97706"] as [string, string],
        onPress: () => router.push("/invoices"),
      },
    ],
    [colors],
  );

  return (
    <Screen scroll padded={false} inTabs refreshing={refreshing} onRefresh={onRefresh}>
      <DashboardHeroBanner
        greeting={getTimeGreeting()}
        firstName={patient?.firstName ?? "Guest"}
        statusLabel={
          hasScore
            ? `${getToxicLevelShort(toxicPercent)} toxic load`
            : "Ready for your first assessment"
        }
        statusColor={levelColor}
        initials={initials}
        onProfilePress={() => router.push("/profile")}
      />

      <View style={styles.body}>
        {loadError ? (
          <ApiConnectionBanner
            message={loadError}
            apiUrl={apiUrl ?? undefined}
            triedUrls={triedUrls ?? undefined}
            onRetry={onRefresh}
          />
        ) : null}

        {focusAction && !loadError && (
          <Pressable onPress={focusAction.onPress} style={({ pressed }) => pressed && styles.pressed}>
            <LinearGradient
              colors={[colors.gradientStart, colors.teal, colors.tealLight]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={[styles.focusCard, shadows.glow]}
            >
              <View style={styles.focusIcon}>
                <Ionicons name={focusAction.icon} size={22} color="#ffffff" />
              </View>
              <View style={styles.focusCopy}>
                <Text style={styles.focusEyebrow}>Today's focus</Text>
                <Text style={styles.focusTitle}>{focusAction.title}</Text>
                <Text style={styles.focusBody}>{focusAction.body}</Text>
              </View>
              <Ionicons name="arrow-forward-circle" size={28} color="rgba(255,255,255,0.85)" />
            </LinearGradient>
          </Pressable>
        )}

        {/* Wellness command center */}
        <GlassCard style={styles.wellnessCard} elevated>
          <View style={styles.wellnessHeader}>
            <View>
              <Text style={styles.eyebrow}>Wellness command center</Text>
              <Text style={styles.sectionTitle}>Your toxic load profile</Text>
            </View>
            {hasScore && latest && <LevelPill percent={toxicPercent} />}
          </View>

          <View style={styles.overviewRow}>
            {hasScore && latest ? (
              <WellnessRing
                percent={toxicPercent}
                label={getToxicLevelShort(toxicPercent)}
                subtitle={`Pkg ${latest.packageNumber}`}
                size={140}
              />
            ) : (
              <Pressable
                style={[styles.ctaRing, { backgroundColor: colors.accentSoft, borderColor: colors.borderLight }]}
                onPress={() => router.push("/(tabs)/challenge/assessment")}
              >
                <LinearGradient
                  colors={[colors.teal, colors.tealLight]}
                  style={styles.ctaRingInner}
                >
                  <Ionicons name="add" size={32} color="#ffffff" />
                </LinearGradient>
                <Text style={[styles.ctaRingText, { color: colors.teal }]}>Start assessment</Text>
              </Pressable>
            )}
            <View style={styles.overviewCopy}>
              {hasScore && latest ? (
                <>
                  <Text style={styles.bigMetric}>{latest.toxicLevelLabel}</Text>
                  <Text style={styles.meta}>
                    {latest.grandTotal}/{latest.maxTotal} points · {formatRelativeDate(latest.completedAt)}
                  </Text>
                  {data?.trendDelta != null && (
                    <View style={[styles.trendBadge, { backgroundColor: colors.accentSoft }]}>
                      <Ionicons
                        name={data.trendDelta <= 0 ? "trending-down" : "trending-up"}
                        size={16}
                        color={data.trendDelta <= 0 ? colors.success : colors.warning}
                      />
                      <Text
                        style={[
                          styles.trendText,
                          { color: data.trendDelta <= 0 ? colors.success : colors.warning },
                        ]}
                      >
                        {data.trendDelta > 0 ? "+" : ""}
                        {data.trendDelta.toFixed(1)}% vs last test
                      </Text>
                    </View>
                  )}
                  <Pressable
                    style={[styles.detailLink, { borderColor: colors.borderLight }]}
                    onPress={() => router.push("/profile")}
                  >
                    <Text style={[styles.detailLinkText, { color: colors.teal }]}>View full history</Text>
                    <Ionicons name="chevron-forward" size={14} color={colors.teal} />
                  </Pressable>
                </>
              ) : (
                <>
                  <Text style={styles.meta}>
                    Complete the 63-question detox challenge to unlock your personalized toxic load
                    score, category breakdown, and therapy package.
                  </Text>
                  <Pressable
                    style={[styles.detailLink, { borderColor: colors.borderLight, marginTop: 12 }]}
                    onPress={() => router.push("/(tabs)/challenge/assessment")}
                  >
                    <Text style={[styles.detailLinkText, { color: colors.teal }]}>Begin detox test</Text>
                    <Ionicons name="arrow-forward" size={14} color={colors.teal} />
                  </Pressable>
                </>
              )}
            </View>
          </View>
        </GlassCard>

        <DashboardQuickActions actions={quickActions} />

        {hasScore && latest && data?.categoryBreakdown && data.categoryBreakdown.length > 0 && (
          <GlassCard style={styles.sectionCard} elevated>
            <Pressable onPress={() => router.push("/products")} style={styles.productsLinkRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.eyebrow}>Wellness products</Text>
                <Text style={styles.sectionTitle}>Your top 3 recommendations</Text>
                <Text style={styles.meta}>
                  Based on {data.categoryBreakdown.slice(0, 3).map((c) => c.name).join(", ")}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={colors.teal} />
            </Pressable>
            <ProductRecommendations
              categories={data.categoryBreakdown.map((c) => ({
                categoryId: c.categoryId,
                name: c.name,
                percent: c.percent,
              }))}
              assessmentId={latest.id}
              compact
              showCheckoutActions={false}
            />
            <Pressable onPress={() => router.push("/products")}>
              <Text style={[styles.viewAllLink, { color: colors.teal }]}>
                View all · purchase history · checkout →
              </Text>
            </Pressable>
          </GlassCard>
        )}

        {data?.dietPlan && (
          <Pressable onPress={() => router.push("/diet-plan")}>
            <GlassCard style={styles.sectionCard} elevated>
              <View style={styles.dietPlanRow}>
                <View style={[styles.dietPlanIcon, { backgroundColor: colors.accentSoft }]}>
                  <Text style={{ fontSize: 28 }}>🥗</Text>
                </View>
                <View style={styles.dietPlanCopy}>
                  <Text style={styles.eyebrow}>Live diet plan</Text>
                  <Text style={styles.sectionTitle}>{data.dietPlan.title}</Text>
                  <Text style={styles.meta}>
                    {data.dietPlan.toxicLevelLabel} ·{" "}
                    {data.dietPlan.toxicLevelPercent.toFixed(1)}%
                    {data.dietPlan.customizedAt
                      ? " · Updated by care team"
                      : " · Suggested after your result"}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={colors.teal} />
              </View>
            </GlassCard>
          </Pressable>
        )}

        {(data?.assessmentHistory.length ?? 0) >= 2 && (
          <GlassCard style={styles.sectionCard} elevated>
            <SectionLabel title="Toxic load trend" subtitle={`Last ${data!.assessmentHistory.length} assessments`} />
            <ToxicTrendChart history={data!.assessmentHistory} />
          </GlassCard>
        )}

        {(data?.categoryBreakdown.length ?? 0) > 0 && (
          <GlassCard style={styles.sectionCard} elevated>
            <SectionLabel title="Category breakdown" subtitle="Highest impact areas from latest test" />
            <CategoryBreakdown categories={data!.categoryBreakdown} />
          </GlassCard>
        )}

        {/* Therapy journey hidden while booking is disabled */}
        {MOBILE_FEATURES.booking && (
          <GlassCard style={styles.sectionCard} elevated>
            <TherapyJourney
              completed={data?.completedSessions ?? 0}
              total={journeyTotal}
              packageNumber={latest?.packageNumber}
            />
          </GlassCard>
        )}

        {insights.length > 0 && (
          <>
            <Text style={styles.sectionTitleOuter}>Smart insights</Text>
            <View style={styles.insightGrid}>
              {chunkInsights(insights).map((row, rowIndex) => (
                <View key={rowIndex} style={styles.insightRow}>
                  {row.map((item) => (
                    <View key={item.title} style={styles.insightCell}>
                      <GlassCard style={styles.insightCard} onPress={item.onPress} elevated>
                        <View style={[styles.insightIcon, { backgroundColor: `${item.color}20` }]}>
                          <Ionicons name={item.icon} size={20} color={item.color} />
                        </View>
                        <Text style={styles.insightTitle} numberOfLines={2} ellipsizeMode="tail">
                          {item.title}
                        </Text>
                        <Text style={styles.insightBody} numberOfLines={3} ellipsizeMode="tail">
                          {item.body}
                        </Text>
                      </GlassCard>
                    </View>
                  ))}
                  {row.length === 1 ? <View style={styles.insightCell} /> : null}
                </View>
              ))}
            </View>
          </>
        )}

        {/* Upcoming sessions hidden while booking is disabled */}
        {MOBILE_FEATURES.booking && data && data.upcomingSessions.length > 0 && (
          <>
            <Text style={styles.sectionTitleOuter}>Upcoming sessions</Text>
            {data.upcomingSessions.map((s, i) => (
              <GlassCard
                key={s.id}
                style={styles.timelineCard}
                onPress={() => router.push("/(tabs)/book")}
                elevated
              >
                <View style={styles.timelineLine}>
                  <View
                    style={[
                      styles.timelineDot,
                      i === 0 && [styles.timelineDotActive, { backgroundColor: colors.teal }],
                    ]}
                  />
                  {i < data.upcomingSessions.length - 1 && (
                    <View style={[styles.timelineStem, { backgroundColor: colors.border }]} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.timelineDate}>
                    {formatSessionDateShort(s.scheduledAt)}
                  </Text>
                  <Text style={styles.timelineMeta}>Detox therapy · {s.durationMins} min with your care team</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={colors.skyMuted} />
              </GlassCard>
            ))}
          </>
        )}

        {/* Package booking CTA hidden while booking is disabled */}
        {MOBILE_FEATURES.booking && latest && (
          <LinearGradient
            colors={colors.heroGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.packageCta, shadows.float]}
          >
            <View style={styles.packageBadge}>
              <Ionicons name="medkit" size={14} color="#ffffff" />
              <Text style={styles.packageBadgeText}>Recommended by care team</Text>
            </View>
            <Text style={styles.packageTitle}>Package {latest.packageNumber}</Text>
            <Text style={styles.packageSub}>
              {latest.packageSessions} detox sessions tailored to your {Math.round(toxicPercent)}% toxic load
            </Text>
            <Pressable onPress={() => router.push("/(tabs)/book")}>
              <LinearGradient
                colors={colors.surfaceGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.packageBtn}
              >
                <Text style={[styles.packageBtnText, { color: colors.teal }]}>Book next session</Text>
                <Ionicons name="arrow-forward" size={16} color={colors.teal} />
              </LinearGradient>
            </Pressable>
          </LinearGradient>
        )}
      </View>
    </Screen>
  );
}

function SectionLabel({ title, subtitle }: { title: string; subtitle: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={{ fontFamily: fonts.displayMedium, fontSize: 18, color: colors.navy }}>{title}</Text>
      <Text style={{ fontFamily: fonts.body, fontSize: 12, color: colors.skyMuted, marginTop: 2 }}>
        {subtitle}
      </Text>
    </View>
  );
}

function buildFocusAction(data: DashboardData | null) {
  const latest = data?.latestAssessment;

  if (!latest) {
    return {
      icon: "flask-outline" as const,
      title: "Take your first detox test",
      body: "Unlock your toxic load score and personalized wellness plan.",
      onPress: () => router.push("/(tabs)/challenge/assessment"),
    };
  }
  if (MOBILE_FEATURES.booking && (data?.upcomingSessions.length ?? 0) === 0) {
    return {
      icon: "calendar-outline" as const,
      title: "Book your next session",
      body: "Stay on track with detox therapy at Health Challenge Test Miami.",
      onPress: () => router.push("/(tabs)/book"),
    };
  }
  if ((data.pendingInvoices ?? 0) > 0) {
    return {
      icon: "receipt-outline" as const,
      title: "Invoice awaiting payment",
      body: `${data.pendingInvoices} bill(s) need your attention.`,
      onPress: () => router.push("/invoices"),
    };
  }
  if (MOBILE_FEATURES.booking) {
    const next = data.upcomingSessions[0];
    if (next) {
      return {
        icon: "time-outline" as const,
        title: "Next session coming up",
        body: formatSessionDateShort(next.scheduledAt),
        onPress: () => router.push("/(tabs)/book"),
      };
    }
  }
  return {
    icon: "chatbubble-ellipses-outline" as const,
    title: "Chat with AI wellness coach",
    body: "Get nutrition tips and detox guidance anytime.",
    onPress: () => router.push("/(tabs)/chat"),
  };
}

function chunkInsights<T>(items: T[]): T[][] {
  const rows: T[][] = [];
  for (let i = 0; i < items.length; i += 2) {
    rows.push(items.slice(i, i + 2));
  }
  return rows;
}

function buildInsights(data: DashboardData | null, colors: ThemeColors) {
  const items: Array<{
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    body: string;
    color: string;
    onPress?: () => void;
  }> = [];

  const latest = data?.latestAssessment;

  if (!latest) {
    items.push({
      icon: "flask-outline",
      title: "First assessment",
      body: "Complete the detox challenge to unlock your full wellness dashboard.",
      color: colors.teal,
      onPress: () => router.push("/(tabs)/challenge/assessment"),
    });
  } else if (data.trendDelta != null && data.trendDelta < 0) {
    items.push({
      icon: "trending-down-outline",
      title: "Improving",
      body: `Your toxic load dropped ${Math.abs(data.trendDelta).toFixed(1)}% since your last test.`,
      color: colors.success,
    });
  } else if (data.trendDelta != null && data.trendDelta > 0) {
    items.push({
      icon: "alert-circle-outline",
      title: "Score increased",
      body: "Review recommended products and your diet plan after lifestyle changes.",
      color: colors.warning,
      onPress: () => router.push("/diet-plan"),
    });
  }

  if (MOBILE_FEATURES.booking && (data?.upcomingSessions.length ?? 0) === 0 && latest) {
    items.push({
      icon: "calendar-outline",
      title: "No sessions booked",
      body: "Schedule your next detox therapy session at Health Challenge Test Miami.",
      color: colors.sky,
      onPress: () => router.push("/(tabs)/book"),
    });
  }

  if ((data?.pendingInvoices ?? 0) > 0) {
    items.push({
      icon: "receipt-outline",
      title: "Pending invoice",
      body: `You have ${data!.pendingInvoices} invoice(s) awaiting payment.`,
      color: colors.warning,
      onPress: () => router.push("/invoices"),
    });
  }

  items.push({
    icon: "chatbubble-ellipses-outline",
    title: "AI wellness coach",
    body: "Ask about nutrition, detox tips, or your results anytime.",
    color: colors.cyan,
    onPress: () => router.push("/(tabs)/chat"),
  });

  return items.slice(0, 4);
}

function createDashboardStyles(colors: ThemeColors) {
  return StyleSheet.create({
    body: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
    pressed: { opacity: 0.94 },
    focusCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      padding: 18,
      borderRadius: radius.xl,
      marginBottom: spacing.lg,
    },
    focusIcon: {
      width: 48,
      height: 48,
      borderRadius: 16,
      backgroundColor: "rgba(255,255,255,0.2)",
      alignItems: "center",
      justifyContent: "center",
    },
    focusCopy: { flex: 1 },
    focusEyebrow: {
      fontFamily: fonts.bodyBold,
      fontSize: 10,
      letterSpacing: 1,
      textTransform: "uppercase",
      color: "rgba(255,255,255,0.75)",
    },
    focusTitle: { fontFamily: fonts.bodyBold, fontSize: 16, color: "#ffffff", marginTop: 2 },
    focusBody: { fontFamily: fonts.body, fontSize: 13, color: "rgba(255,255,255,0.88)", marginTop: 3 },
    wellnessCard: { marginBottom: spacing.lg },
    wellnessHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: spacing.md,
    },
    eyebrow: {
      fontFamily: fonts.bodyBold,
      fontSize: 10,
      color: colors.teal,
      textTransform: "uppercase",
      letterSpacing: 1,
    },
    sectionTitle: {
      fontFamily: fonts.displayMedium,
      fontSize: 20,
      color: colors.navy,
      marginTop: 4,
    },
    levelPill: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: radius.full,
    },
    levelPillText: { fontFamily: fonts.bodyBold, fontSize: 12 },
    overviewRow: { flexDirection: "row", alignItems: "center", gap: spacing.md },
    overviewCopy: { flex: 1 },
    bigMetric: {
      fontFamily: fonts.displayMedium,
      fontSize: 18,
      color: colors.navy,
      lineHeight: 24,
    },
    meta: { fontFamily: fonts.body, fontSize: 13, color: colors.skyMuted, marginTop: 6, lineHeight: 19 },
    trendBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      marginTop: 12,
      paddingHorizontal: 10,
      paddingVertical: 6,
      borderRadius: radius.full,
      alignSelf: "flex-start",
    },
    trendText: { fontFamily: fonts.bodyBold, fontSize: 12 },
    detailLink: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      marginTop: 14,
      paddingTop: 12,
      borderTopWidth: 1,
    },
    detailLinkText: { fontFamily: fonts.bodyBold, fontSize: 13 },
    ctaRing: {
      width: 140,
      height: 140,
      borderRadius: 70,
      borderWidth: 2,
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
    },
    ctaRingInner: {
      width: 72,
      height: 72,
      borderRadius: 36,
      alignItems: "center",
      justifyContent: "center",
    },
    ctaRingText: { fontFamily: fonts.bodyBold, fontSize: 12 },
    sectionTitleOuter: {
      fontFamily: fonts.displayMedium,
      fontSize: 20,
      color: colors.navy,
      marginBottom: 12,
    },
    sectionCard: { marginBottom: spacing.md },
    dietPlanRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.md,
    },
    dietPlanIcon: {
      width: 52,
      height: 52,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
    },
    dietPlanCopy: { flex: 1 },
    productsLinkRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: spacing.sm,
      marginBottom: spacing.sm,
    },
    viewAllLink: {
      fontFamily: fonts.bodyBold,
      fontSize: 13,
      textAlign: "center",
      marginTop: spacing.sm,
    },
    insightGrid: { gap: 12, marginBottom: spacing.lg },
    insightRow: { flexDirection: "row", gap: 12, alignItems: "stretch" },
    insightCell: { flex: 1, minWidth: 0 },
    insightCard: {
      flex: 1,
      minHeight: 156,
      paddingVertical: 4,
    },
    insightIcon: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 10,
    },
    insightTitle: {
      fontFamily: fonts.bodyBold,
      fontSize: 14,
      color: colors.navy,
      lineHeight: 18,
    },
    insightBody: {
      fontFamily: fonts.body,
      fontSize: 12,
      color: colors.skyMuted,
      marginTop: 6,
      lineHeight: 17,
    },
    timelineCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      marginBottom: 10,
      paddingVertical: 12,
    },
    timelineLine: { alignItems: "center", width: 20 },
    timelineDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.border,
    },
    timelineDotActive: { width: 12, height: 12, borderRadius: 6 },
    timelineStem: { width: 2, flex: 1, minHeight: 24, marginTop: 4 },
    timelineDate: { fontFamily: fonts.bodyBold, fontSize: 14, color: colors.navy },
    timelineMeta: { fontFamily: fonts.body, fontSize: 12, color: colors.skyMuted, marginTop: 2 },
    packageCta: {
      borderRadius: radius.xl,
      padding: spacing.lg,
      marginBottom: spacing.md,
    },
    packageBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
      alignSelf: "flex-start",
      backgroundColor: "rgba(255,255,255,0.18)",
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: radius.full,
      marginBottom: 10,
    },
    packageBadgeText: { fontFamily: fonts.bodyBold, fontSize: 11, color: "#ffffff" },
    packageTitle: { fontFamily: fonts.displayMedium, fontSize: 22, color: "#ffffff" },
    packageSub: {
      fontFamily: fonts.body,
      fontSize: 14,
      color: "rgba(255,255,255,0.88)",
      marginTop: 6,
      lineHeight: 20,
    },
    packageBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      alignSelf: "flex-start",
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: radius.full,
      marginTop: 16,
      overflow: "hidden",
    },
    packageBtnText: { fontFamily: fonts.bodyBold, fontSize: 14 },
  });
}
