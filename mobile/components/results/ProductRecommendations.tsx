import { useMemo, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useTheme } from "@/hooks/useTheme";
import { useCartStore } from "@/lib/cart-store";
import {
  formatPrice,
  getCategoryProductIcon,
  getTop3ProductRecommendations,
  normalizeCategoryScores,
  RANK_COLORS,
  RANK_LABELS,
  type CategoryScore,
  type RankedProductRecommendation,
} from "@/lib/product-recommendations";
import { Button } from "@/components/ui/Button";
import { EyebrowLabel } from "@/components/ui/SectionHeader";
import { fonts, radius, spacing } from "@/constants/theme";

type Props = {
  categories: Array<CategoryScore | { id?: string; categoryId?: string; name: string; percent: number }>;
  assessmentId?: string | null;
  compact?: boolean;
  /** Full-page layout on Wellness Products screen */
  page?: boolean;
  purchasedProductIds?: string[];
  showCheckoutActions?: boolean;
  hideHeader?: boolean;
};

export function ProductRecommendations({
  categories,
  assessmentId,
  compact,
  page,
  purchasedProductIds = [],
  showCheckoutActions = true,
  hideHeader = false,
}: Props) {
  const { colors } = useTheme();
  const cartItems = useCartStore((s) => s.items);
  const addItem = useCartStore((s) => s.addItem);
  const addAll = useCartStore((s) => s.addAll);
  const setAssessmentId = useCartStore((s) => s.setAssessmentId);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, i) => sum + i.quantity, 0),
    [cartItems],
  );
  const cartQtyByProduct = useMemo(
    () => Object.fromEntries(cartItems.map((i) => [i.productId, i.quantity])),
    [cartItems],
  );

  const normalizedCategories = useMemo(
    () => normalizeCategoryScores(categories),
    [categories],
  );
  const recommendations = useMemo(
    () => getTop3ProductRecommendations(normalizedCategories),
    [normalizedCategories],
  );

  const purchased = new Set(purchasedProductIds);

  function handleAdd(rec: RankedProductRecommendation) {
    if (assessmentId) setAssessmentId(assessmentId);
    addItem(rec);
  }

  function handleAddAll() {
    if (assessmentId) setAssessmentId(assessmentId);
    addAll(recommendations.filter((r) => !purchased.has(r.product.id)));
  }

  function goCheckout() {
    if (assessmentId) setAssessmentId(assessmentId);
    router.push("/checkout");
  }

  if (recommendations.length === 0) {
    return (
      <View style={[styles.wrap, compact && styles.wrapCompact, page && styles.wrapPage]}>
        {!hideHeader && !compact && (
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <EyebrowLabel text="Based on your test" />
              <Text style={[styles.title, { color: colors.navy }]}>
                Top 3 wellness products
              </Text>
            </View>
          </View>
        )}
        <View style={[styles.emptyBox, { backgroundColor: colors.accentSoft, borderColor: colors.borderLight }]}>
          <Ionicons name="cart-outline" size={28} color={colors.teal} />
          <Text style={[styles.emptyTitle, { color: colors.navy }]}>
            Recommendations unavailable
          </Text>
          <Text style={[styles.emptySub, { color: colors.skyMuted }]}>
            Complete the full detox test to unlock personalized product picks for your top
            categories.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.wrap, compact && styles.wrapCompact, page && styles.wrapPage]}>
      {!hideHeader && !compact && (
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <EyebrowLabel text="Based on your test" />
            <Text style={[styles.title, { color: colors.navy }]}>
              Top 3 wellness products
            </Text>
            <Text style={[styles.sub, { color: colors.skyMuted }]}>
              Matched to your highest category scores — #1 is your top priority.
            </Text>
          </View>
          {!page && (
            <Pressable onPress={() => router.push("/products")} hitSlop={8}>
              <Ionicons name="open-outline" size={20} color={colors.teal} />
            </Pressable>
          )}
        </View>
      )}

      {recommendations.map((rec) => (
        <ProductCard
          key={`${rec.rank}-${rec.product.id}`}
          rec={rec}
          purchased={purchased.has(rec.product.id)}
          cartQty={cartQtyByProduct[rec.product.id] ?? 0}
          onAdd={() => handleAdd(rec)}
          showActions={showCheckoutActions}
          compact={compact}
          page={page}
        />
      ))}

      {showCheckoutActions && (
        <View style={[styles.actions, page && styles.actionsPage]}>
          <Button
            title="Add all 3 to cart"
            variant="secondary"
            onPress={handleAddAll}
            style={{ flex: 1 }}
          />
          <Button
            title={cartCount > 0 ? `Checkout (${cartCount})` : "Go to checkout"}
            onPress={goCheckout}
            style={{ flex: 1 }}
          />
        </View>
      )}
    </View>
  );
}

function ProductImage({
  rec,
  page,
}: {
  rec: RankedProductRecommendation;
  page?: boolean;
}) {
  const { colors } = useTheme();
  const [failed, setFailed] = useState(false);
  const iconName = getCategoryProductIcon(rec.categoryId) as keyof typeof Ionicons.glyphMap;

  if (failed) {
    return (
      <View
        style={[
          page ? styles.pageImage : styles.image,
          styles.imageFallback,
          { backgroundColor: colors.accentSoft },
        ]}
      >
        <Ionicons name={iconName} size={page ? 40 : 28} color={colors.teal} />
      </View>
    );
  }

  return (
    <Image
      source={{ uri: rec.product.imageUrl }}
      style={page ? styles.pageImage : styles.image}
      resizeMode="cover"
      onError={() => setFailed(true)}
    />
  );
}

function ProductCard({
  rec,
  purchased,
  cartQty,
  onAdd,
  showActions,
  compact,
  page,
}: {
  rec: RankedProductRecommendation;
  purchased: boolean;
  cartQty: number;
  onAdd: () => void;
  showActions: boolean;
  compact?: boolean;
  page?: boolean;
}) {
  const { colors } = useTheme();
  const rankColor = RANK_COLORS[rec.rank] ?? colors.teal;
  const inCart = cartQty > 0;

  const addLabel = inCart
    ? `In cart (${cartQty}) · Add another`
    : purchased
      ? "Buy again"
      : "Add to cart";

  if (compact) {
    return (
      <View style={[styles.compactRow, { borderTopColor: colors.borderLight }]}>
        <View style={[styles.compactRank, { backgroundColor: `${rankColor}18` }]}>
          <Text style={[styles.compactRankText, { color: rankColor }]}>#{rec.rank}</Text>
        </View>
        <View style={styles.compactCopy}>
          <Text style={[styles.compactName, { color: colors.navy }]} numberOfLines={1}>
            {rec.product.name}
          </Text>
          <Text style={[styles.compactMeta, { color: colors.skyMuted }]}>
            {rec.categoryName} Test · {rec.categoryPercent.toFixed(1)}%
          </Text>
        </View>
        <Text style={[styles.compactPrice, { color: colors.teal }]}>
          {formatPrice(rec.product.price)}
        </Text>
        {inCart ? (
          <Text style={[styles.compactCart, { color: colors.teal }]}>×{cartQty}</Text>
        ) : purchased ? (
          <Ionicons name="checkmark-circle" size={18} color={colors.teal} />
        ) : null}
      </View>
    );
  }

  return (
    <View
      style={[
        page ? styles.pageCard : styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.borderLight,
        },
      ]}
    >
      <ProductImage rec={rec} page={page} />
      <View style={page ? styles.pageBody : styles.cardBody}>
        <View style={styles.cardTop}>
          <View style={[styles.rankBadge, { backgroundColor: `${rankColor}18` }]}>
            <Text style={[styles.rankText, { color: rankColor }]}>
              #{rec.rank} · {RANK_LABELS[rec.rank]}
            </Text>
          </View>
          <Text style={[styles.price, { color: colors.teal }]}>
            {formatPrice(rec.product.price)}
          </Text>
        </View>
        <Text style={[styles.catLine, { color: colors.teal }]}>
          {rec.categoryName} Test · {rec.categoryPercent.toFixed(1)}% match
        </Text>
        <Text style={[styles.productName, { color: colors.navy }]}>{rec.product.name}</Text>
        <Text
          style={[styles.productDesc, { color: colors.skyMuted }]}
          numberOfLines={page ? undefined : 3}
        >
          {rec.product.description}
        </Text>
        {purchased && !inCart && (
          <View style={[styles.purchasedPill, { backgroundColor: `${colors.teal}15` }]}>
            <Ionicons name="checkmark-circle" size={14} color={colors.teal} />
            <Text style={[styles.purchasedText, { color: colors.teal }]}>Previously purchased</Text>
          </View>
        )}
        {showActions ? (
          <Button
            title={addLabel}
            variant={inCart ? "secondary" : "primary"}
            onPress={onAdd}
            style={{ marginTop: spacing.sm }}
          />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  wrapCompact: { gap: 0 },
  wrapPage: { gap: spacing.md },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 20,
    marginTop: 2,
  },
  sub: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  emptyBox: {
    alignItems: "center",
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: spacing.sm,
  },
  emptyTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    textAlign: "center",
  },
  emptySub: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
  },
  card: {
    flexDirection: "row",
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: "hidden",
    minHeight: 132,
  },
  pageCard: {
    borderRadius: radius.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  pageImage: {
    width: "100%",
    height: 160,
    backgroundColor: "#e8f4f8",
  },
  pageBody: {
    gap: 6,
    padding: spacing.md,
  },
  image: {
    width: 104,
    height: 132,
    backgroundColor: "#e8f4f8",
  },
  imageFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  cardBody: {
    flex: 1,
    padding: spacing.md,
    gap: 4,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  rankBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  rankText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
  },
  price: {
    fontFamily: fonts.displayMedium,
    fontSize: 16,
  },
  catLine: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
  },
  productName: {
    fontFamily: fonts.displayMedium,
    fontSize: 16,
    lineHeight: 22,
  },
  productDesc: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
  },
  purchasedPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    alignSelf: "flex-start",
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  purchasedText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: spacing.sm,
  },
  actionsPage: {
    marginTop: spacing.xs,
  },
  compactRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  compactRank: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  compactRankText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  compactCopy: { flex: 1, minWidth: 0 },
  compactName: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  compactMeta: {
    fontFamily: fonts.body,
    fontSize: 11,
    marginTop: 2,
  },
  compactPrice: {
    fontFamily: fonts.bodyBold,
    fontSize: 13,
  },
  compactCart: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
});
