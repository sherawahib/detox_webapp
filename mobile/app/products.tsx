import { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Stack, router } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { PhotoBanner } from "@/components/PhotoBanner";
import { ProductRecommendations } from "@/components/results/ProductRecommendations";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { EyebrowLabel } from "@/components/ui/SectionHeader";
import { useTheme } from "@/hooks/useTheme";
import { api, type ProductOrder, type ProductsSummary } from "@/lib/api";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice, type RankedProductRecommendation } from "@/lib/product-recommendations";
import { formatDateTime } from "@/lib/wellness";
import { fonts, radius, spacing } from "@/constants/theme";

export default function ProductsScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [data, setData] = useState<ProductsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const cartItems = useCartStore((s) => s.items);
  const addAll = useCartStore((s) => s.addAll);
  const setAssessmentId = useCartStore((s) => s.setAssessmentId);
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api.productsSummary());
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const categories =
    data?.recommendations.map((r) => ({
      categoryId: r.categoryId,
      name: r.categoryName,
      percent: r.categoryPercent,
    })) ?? [];

  const pendingCount = data?.pendingRecommendations.length ?? 0;
  const purchasedCount = data?.purchasedProductIds.length ?? 0;

  function pendingToCartRec(
    r: ProductsSummary["pendingRecommendations"][number],
  ): RankedProductRecommendation {
    return {
      rank: r.rank as 1 | 2 | 3,
      categoryId: r.categoryId,
      categoryName: r.categoryName,
      categoryPercent: r.categoryPercent,
      product: r.product,
    };
  }

  function handleAddPending(rec: ProductsSummary["pendingRecommendations"][number]) {
    if (data?.assessmentId) setAssessmentId(data.assessmentId);
    addAll([pendingToCartRec(rec)]);
  }

  function handleAddAllPending() {
    if (!data?.pendingRecommendations.length) return;
    if (data.assessmentId) setAssessmentId(data.assessmentId);
    addAll(data.pendingRecommendations.map(pendingToCartRec));
    router.push("/checkout");
  }

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <Screen scroll padded={false}>
        <PhotoBanner variant="auth" style={styles.banner}>
          <View style={styles.bannerNav}>
            <Pressable
              onPress={() => router.back()}
              style={[
                styles.backBtn,
                { backgroundColor: "rgba(255,255,255,0.18)", borderColor: "rgba(255,255,255,0.3)" },
              ]}
            >
              <Ionicons name="arrow-back" size={20} color={colors.textOnHero} />
            </Pressable>
            <DarkModeToggle variant="onDark" />
          </View>
          <Text style={[styles.bannerTitle, { color: colors.textOnHero }]}>Wellness Products</Text>
          <Text style={[styles.bannerSub, { color: colors.textOnHeroMuted }]}>
            Personalized picks from your detox test · track purchases
          </Text>
        </PhotoBanner>

        <View style={styles.body}>
          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator color={colors.teal} size="large" />
              <Text style={[styles.loadingText, { color: colors.skyMuted }]}>
                Loading your recommendations…
              </Text>
            </View>
          ) : !data?.assessmentId ? (
            <GlassCard elevated style={styles.emptyCard}>
              <View style={[styles.emptyIcon, { backgroundColor: colors.accentSoft }]}>
                <Ionicons name="flask-outline" size={28} color={colors.teal} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.navy }]}>
                Complete a detox test first
              </Text>
              <Text style={[styles.emptySub, { color: colors.skyMuted }]}>
                We match the top 3 wellness products to your highest category scores after each
                assessment — emotions, skin, digestive, and more.
              </Text>
              <Button
                title="Take the detox test"
                onPress={() => router.push("/(tabs)/challenge/assessment")}
                style={{ marginTop: spacing.lg, width: "100%" }}
              />
            </GlassCard>
          ) : (
            <>
              <GlassCard elevated style={styles.summaryCard}>
                <View style={styles.summaryTop}>
                  <View style={[styles.summaryIcon, { backgroundColor: colors.accentSoft }]}>
                    <Ionicons name="sparkles" size={22} color={colors.teal} />
                  </View>
                  <View style={styles.summaryCopy}>
                    <EyebrowLabel text="Latest assessment" />
                    <Text style={[styles.summaryDate, { color: colors.navy }]}>
                      {data.assessmentDate ? formatDateTime(data.assessmentDate) : "Recent test"}
                    </Text>
                    <Text style={[styles.summaryHint, { color: colors.skyMuted }]}>
                      Top 3 products ranked by your highest category percentages.
                    </Text>
                  </View>
                </View>
                <View style={styles.statRow}>
                  <StatChip label="Recommended" value="3" colors={colors} />
                  <StatChip label="Pending" value={String(pendingCount)} colors={colors} accent />
                  <StatChip label="Purchased" value={String(purchasedCount)} colors={colors} />
                </View>
                {cartCount > 0 && (
                  <Button
                    title={`View cart · ${cartCount} item${cartCount === 1 ? "" : "s"}`}
                    onPress={() => router.push("/checkout")}
                    variant="pill"
                    style={{ marginTop: spacing.md }}
                  />
                )}
              </GlassCard>

              <View style={styles.sectionHead}>
                <EyebrowLabel text="Your top picks" />
                <Text style={[styles.sectionTitle, { color: colors.navy }]}>
                  Recommended for you
                </Text>
                <Text style={[styles.sectionSub, { color: colors.skyMuted }]}>
                  #1 is your highest priority based on test results. Add one, two, or all three.
                </Text>
              </View>

              <ProductRecommendations
                categories={categories}
                assessmentId={data.assessmentId}
                purchasedProductIds={data.purchasedProductIds}
                page
                hideHeader
              />

              {data.pendingRecommendations.length > 0 && (
                <>
                  <View style={[styles.sectionHead, { marginTop: spacing.lg }]}>
                    <EyebrowLabel text="Still available" />
                    <Text style={[styles.sectionTitle, { color: colors.navy }]}>
                      Ready to purchase
                    </Text>
                  </View>
                  <GlassCard elevated>
                    {data.pendingRecommendations.map((r, index) => (
                      <Pressable
                        key={r.product.id}
                        onPress={() => handleAddPending(r)}
                        style={({ pressed }) => [
                          styles.pendingRow,
                          index > 0 && { borderTopWidth: 1, borderTopColor: colors.borderLight },
                          pressed && { opacity: 0.85 },
                        ]}
                      >
                        <View style={[styles.pendingRank, { backgroundColor: colors.accentSoft }]}>
                          <Text style={[styles.pendingRankText, { color: colors.teal }]}>
                            #{r.rank}
                          </Text>
                        </View>
                        <View style={styles.pendingCopy}>
                          <Text style={[styles.pendingName, { color: colors.navy }]}>
                            {r.product.name}
                          </Text>
                          <Text style={[styles.pendingMeta, { color: colors.skyMuted }]}>
                            {r.categoryName} · {formatPrice(r.product.price)}
                          </Text>
                        </View>
                        <Ionicons name="add-circle-outline" size={22} color={colors.teal} />
                      </Pressable>
                    ))}
                    <Button
                      title="Add remaining to cart"
                      variant="secondary"
                      onPress={handleAddAllPending}
                      style={{ marginTop: spacing.md }}
                    />
                  </GlassCard>
                </>
              )}

              <View style={[styles.sectionHead, { marginTop: spacing.lg }]}>
                <EyebrowLabel text="Order history" />
                <Text style={[styles.sectionTitle, { color: colors.navy }]}>Purchase history</Text>
                <Text style={[styles.sectionSub, { color: colors.skyMuted }]}>
                  Products you've bought and when — revisit anything you skipped.
                </Text>
              </View>

              {data.orders.length === 0 ? (
                <GlassCard style={styles.emptyHistory}>
                  <Ionicons name="receipt-outline" size={32} color={colors.skyMuted} />
                  <Text style={[styles.emptyHistoryText, { color: colors.skyMuted }]}>
                    No purchases yet. Add products from your recommendations above.
                  </Text>
                </GlassCard>
              ) : (
                data.orders.map((order) => <OrderCard key={order.id} order={order} />)
              )}
            </>
          )}
        </View>
      </Screen>
    </>
  );
}

function StatChip({
  label,
  value,
  colors,
  accent,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>["colors"];
  accent?: boolean;
}) {
  return (
    <View
      style={[
        statStyles.chip,
        {
          backgroundColor: accent ? `${colors.teal}12` : colors.surfaceMuted,
          borderColor: colors.borderLight,
        },
      ]}
    >
      <Text style={[statStyles.value, { color: accent ? colors.teal : colors.navy }]}>{value}</Text>
      <Text style={[statStyles.label, { color: colors.skyMuted }]}>{label}</Text>
    </View>
  );
}

function OrderCard({ order }: { order: ProductOrder }) {
  const { colors } = useTheme();

  return (
    <GlassCard elevated style={{ marginBottom: spacing.sm }}>
      <View style={orderStyles.header}>
        <View style={{ flex: 1 }}>
          <Text style={[orderStyles.number, { color: colors.navy }]}>{order.orderNumber}</Text>
          <Text style={[orderStyles.date, { color: colors.skyMuted }]}>
            {formatDateTime(order.createdAt)}
          </Text>
        </View>
        <View style={[orderStyles.totalBadge, { backgroundColor: `${colors.teal}15` }]}>
          <Text style={[orderStyles.total, { color: colors.teal }]}>
            {formatPrice(order.totalAmount)}
          </Text>
        </View>
      </View>
      <View style={[orderStyles.divider, { backgroundColor: colors.borderLight }]} />
      {order.items.map((item) => (
        <View key={`${order.id}-${item.productId}`} style={orderStyles.item}>
          <View style={[orderStyles.check, { backgroundColor: `${colors.teal}15` }]}>
            <Ionicons name="checkmark" size={12} color={colors.teal} />
          </View>
          <Text style={[orderStyles.itemText, { color: colors.navy }]}>
            {item.name}
            <Text style={{ color: colors.skyMuted }}> ×{item.quantity}</Text>
          </Text>
        </View>
      ))}
    </GlassCard>
  );
}

function createStyles(colors: ReturnType<typeof useTheme>["colors"]) {
  return StyleSheet.create({
    banner: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.xl,
      borderBottomLeftRadius: 28,
      borderBottomRightRadius: 28,
      marginBottom: spacing.md,
    },
    bannerNav: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: spacing.md,
    },
    backBtn: {
      width: 40,
      height: 40,
      borderRadius: 12,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
    },
    bannerTitle: {
      fontFamily: fonts.display,
      fontSize: 28,
      marginBottom: 6,
    },
    bannerSub: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 21,
    },
    body: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xxl,
    },
    loadingWrap: {
      alignItems: "center",
      paddingVertical: spacing.xxl,
      gap: spacing.md,
    },
    loadingText: {
      fontFamily: fonts.body,
      fontSize: 14,
    },
    emptyCard: {
      alignItems: "center",
      paddingVertical: spacing.xl,
    },
    emptyIcon: {
      width: 56,
      height: 56,
      borderRadius: 16,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: spacing.md,
    },
    emptyTitle: {
      fontFamily: fonts.displayMedium,
      fontSize: 20,
      textAlign: "center",
    },
    emptySub: {
      fontFamily: fonts.body,
      fontSize: 14,
      lineHeight: 21,
      marginTop: spacing.sm,
      textAlign: "center",
    },
    summaryCard: { marginBottom: spacing.lg },
    summaryTop: {
      flexDirection: "row",
      gap: spacing.md,
      alignItems: "flex-start",
    },
    summaryIcon: {
      width: 48,
      height: 48,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
    },
    summaryCopy: { flex: 1 },
    summaryDate: {
      fontFamily: fonts.displayMedium,
      fontSize: 17,
      marginTop: 2,
    },
    summaryHint: {
      fontFamily: fonts.body,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 4,
    },
    statRow: {
      flexDirection: "row",
      gap: spacing.sm,
      marginTop: spacing.md,
    },
    sectionHead: {
      marginBottom: spacing.md,
    },
    sectionTitle: {
      fontFamily: fonts.displayMedium,
      fontSize: 20,
      marginTop: 2,
    },
    sectionSub: {
      fontFamily: fonts.body,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 4,
    },
    pendingRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
      paddingVertical: spacing.sm,
    },
    pendingRank: {
      width: 36,
      height: 36,
      borderRadius: 10,
      alignItems: "center",
      justifyContent: "center",
    },
    pendingRankText: {
      fontFamily: fonts.bodyBold,
      fontSize: 13,
    },
    pendingCopy: { flex: 1 },
    pendingName: {
      fontFamily: fonts.bodyBold,
      fontSize: 14,
    },
    pendingMeta: {
      fontFamily: fonts.body,
      fontSize: 12,
      marginTop: 2,
    },
    emptyHistory: {
      alignItems: "center",
      paddingVertical: spacing.xl,
      gap: spacing.sm,
    },
    emptyHistoryText: {
      fontFamily: fonts.body,
      fontSize: 14,
      textAlign: "center",
      lineHeight: 21,
    },
  });
}

const statStyles = StyleSheet.create({
  chip: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  value: {
    fontFamily: fonts.displayMedium,
    fontSize: 20,
  },
  label: {
    fontFamily: fonts.body,
    fontSize: 11,
    marginTop: 2,
  },
});

const orderStyles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  number: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
  },
  date: {
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: 2,
  },
  totalBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  total: {
    fontFamily: fonts.displayMedium,
    fontSize: 16,
  },
  divider: {
    height: 1,
    marginVertical: spacing.sm,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 6,
  },
  check: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  itemText: {
    fontFamily: fonts.body,
    fontSize: 14,
    flex: 1,
  },
});
