import { useState } from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Stack, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Screen } from "@/components/Screen";
import { DarkModeToggle } from "@/components/DarkModeToggle";
import { PhotoBanner } from "@/components/PhotoBanner";
import { Button } from "@/components/ui/Button";
import { GlassCard } from "@/components/ui/GlassCard";
import { EyebrowLabel } from "@/components/ui/SectionHeader";
import { useTheme } from "@/hooks/useTheme";
import { api } from "@/lib/api";
import { useCartStore } from "@/lib/cart-store";
import { formatPrice } from "@/lib/product-recommendations";
import { fonts, radius, spacing } from "@/constants/theme";

export default function CheckoutScreen() {
  const { colors } = useTheme();
  const items = useCartStore((s) => s.items);
  const assessmentId = useCartStore((s) => s.assessmentId);
  const setQuantity = useCartStore((s) => s.setQuantity);
  const removeItem = useCartStore((s) => s.removeItem);
  const clear = useCartStore((s) => s.clear);
  const cartTotal = useCartStore((s) =>
    s.items.reduce((sum, i) => sum + i.price * i.quantity, 0),
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<string | null>(null);

  async function handleCheckout() {
    if (items.length === 0) return;
    setError("");
    setLoading(true);
    try {
      const res = await api.checkoutProducts({
        assessmentId: assessmentId ?? undefined,
        items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
      });
      clear();
      setSuccess(res.order.orderNumber);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Checkout failed");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <>
        <Stack.Screen options={{ headerShown: false }} />
        <Screen scroll padded={false}>
          <PhotoBanner variant="auth" style={styles.banner}>
            <View style={styles.bannerNav}>
              <Pressable
                onPress={() => router.replace("/products")}
                style={[
                  styles.backBtn,
                  { backgroundColor: "rgba(255,255,255,0.18)", borderColor: "rgba(255,255,255,0.3)" },
                ]}
              >
                <Ionicons name="arrow-back" size={20} color={colors.textOnHero} />
              </Pressable>
              <DarkModeToggle variant="onDark" />
            </View>
            <Text style={[styles.bannerTitle, { color: colors.textOnHero }]}>Order confirmed</Text>
            <Text style={[styles.bannerSub, { color: colors.textOnHeroMuted }]}>
              Thank you for your purchase
            </Text>
          </PhotoBanner>

          <View style={styles.body}>
            <GlassCard elevated style={styles.successCard}>
              <View style={[styles.successIcon, { backgroundColor: `${colors.teal}15` }]}>
                <Ionicons name="checkmark-circle" size={48} color={colors.teal} />
              </View>
              <Text style={[styles.successTitle, { color: colors.navy }]}>You're all set!</Text>
              <Text style={[styles.successSub, { color: colors.skyMuted }]}>
                Order <Text style={{ fontFamily: fonts.bodyBold }}>{success}</Text> has been
                placed. View details in your purchase history.
              </Text>
              <Button
                title="View purchase history"
                onPress={() => router.replace("/products")}
                variant="pill"
                style={{ marginTop: spacing.lg, width: "100%" }}
              />
              <Button
                title="Back to home"
                variant="ghost"
                onPress={() => router.replace("/(tabs)")}
                style={{ marginTop: spacing.sm, width: "100%" }}
              />
            </GlassCard>
          </View>
        </Screen>
      </>
    );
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
          <Text style={[styles.bannerTitle, { color: colors.textOnHero }]}>Checkout</Text>
          <Text style={[styles.bannerSub, { color: colors.textOnHeroMuted }]}>
            Review your cart and complete your purchase
          </Text>
        </PhotoBanner>

        <View style={styles.body}>
          {items.length === 0 ? (
            <GlassCard elevated style={styles.emptyCard}>
              <View style={[styles.emptyIcon, { backgroundColor: colors.accentSoft }]}>
                <Ionicons name="cart-outline" size={32} color={colors.teal} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.navy }]}>Your cart is empty</Text>
              <Text style={[styles.emptySub, { color: colors.skyMuted }]}>
                Add recommended products from your test results or the Wellness Products page.
              </Text>
              <Button
                title="Browse recommendations"
                onPress={() => router.push("/products")}
                style={{ marginTop: spacing.lg, width: "100%" }}
              />
            </GlassCard>
          ) : (
            <>
              <View style={styles.sectionHead}>
                <EyebrowLabel text="Your cart" />
                <Text style={[styles.sectionTitle, { color: colors.navy }]}>
                  {items.length} product{items.length === 1 ? "" : "s"}
                </Text>
                <Text style={[styles.sectionSub, { color: colors.skyMuted }]}>
                  Purchase one, two, or all three recommended items.
                </Text>
              </View>

              {items.map((item) => (
                <GlassCard key={item.productId} elevated style={styles.cartRow}>
                  <Image source={{ uri: item.imageUrl }} style={styles.thumb} />
                  <View style={styles.cartCopy}>
                    <View style={styles.cartTop}>
                      <View style={[styles.rankPill, { backgroundColor: `${colors.teal}15` }]}>
                        <Text style={[styles.rankText, { color: colors.teal }]}>
                          #{item.rank} pick
                        </Text>
                      </View>
                      <Pressable onPress={() => removeItem(item.productId)} hitSlop={8}>
                        <Ionicons name="trash-outline" size={18} color={colors.error} />
                      </Pressable>
                    </View>
                    <Text style={[styles.itemName, { color: colors.navy }]}>{item.name}</Text>
                    <Text style={[styles.itemMeta, { color: colors.skyMuted }]}>
                      {item.categoryName}
                    </Text>
                    <View style={styles.bottomRow}>
                      <Text style={[styles.itemPrice, { color: colors.teal }]}>
                        {formatPrice(item.price)}
                      </Text>
                      <View style={styles.qtyRow}>
                        <Pressable
                          onPress={() => setQuantity(item.productId, item.quantity - 1)}
                          style={[styles.qtyBtn, { borderColor: colors.borderLight, backgroundColor: colors.surfaceMuted }]}
                        >
                          <Ionicons name="remove" size={16} color={colors.navy} />
                        </Pressable>
                        <Text style={[styles.qtyText, { color: colors.navy }]}>
                          {item.quantity}
                        </Text>
                        <Pressable
                          onPress={() => setQuantity(item.productId, item.quantity + 1)}
                          style={[styles.qtyBtn, { borderColor: colors.borderLight, backgroundColor: colors.surfaceMuted }]}
                        >
                          <Ionicons name="add" size={16} color={colors.navy} />
                        </Pressable>
                      </View>
                    </View>
                  </View>
                </GlassCard>
              ))}

              <GlassCard elevated style={styles.totalCard}>
                <View style={styles.totalRow}>
                  <Text style={[styles.totalLabel, { color: colors.navy }]}>Order total</Text>
                  <Text style={[styles.totalAmount, { color: colors.teal }]}>
                    {formatPrice(cartTotal)}
                  </Text>
                </View>
                <Text style={[styles.totalNote, { color: colors.skyMuted }]}>
                  Payment is simulated for demo — your order is saved to purchase history.
                </Text>
              </GlassCard>

              {error ? (
                <Text style={[styles.error, { color: colors.error }]}>{error}</Text>
              ) : null}

              <Button
                title={loading ? "Processing…" : "Complete purchase"}
                onPress={handleCheckout}
                loading={loading}
                variant="pill"
                style={{ marginTop: spacing.lg }}
              />
            </>
          )}
        </View>
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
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
  emptyCard: {
    alignItems: "center",
    paddingVertical: spacing.xl,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  emptyTitle: {
    fontFamily: fonts.displayMedium,
    fontSize: 20,
  },
  emptySub: {
    fontFamily: fonts.body,
    fontSize: 14,
    lineHeight: 21,
    marginTop: spacing.sm,
    textAlign: "center",
  },
  cartRow: {
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  thumb: {
    width: 80,
    height: 80,
    borderRadius: radius.lg,
    backgroundColor: "#e8f4f8",
  },
  cartCopy: { flex: 1 },
  cartTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  rankPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  rankText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
  },
  itemName: {
    fontFamily: fonts.displayMedium,
    fontSize: 15,
  },
  itemMeta: {
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: 2,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  itemPrice: {
    fontFamily: fonts.displayMedium,
    fontSize: 16,
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    minWidth: 24,
    textAlign: "center",
  },
  totalCard: {
    marginTop: spacing.sm,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontFamily: fonts.displayMedium,
    fontSize: 18,
  },
  totalAmount: {
    fontFamily: fonts.display,
    fontSize: 26,
  },
  totalNote: {
    fontFamily: fonts.body,
    fontSize: 12,
    lineHeight: 17,
    marginTop: spacing.sm,
  },
  error: {
    fontFamily: fonts.body,
    fontSize: 14,
    marginTop: 12,
    textAlign: "center",
  },
  successCard: {
    alignItems: "center",
    paddingVertical: spacing.xl,
  },
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.md,
  },
  successTitle: {
    fontFamily: fonts.display,
    fontSize: 24,
  },
  successSub: {
    fontFamily: fonts.body,
    fontSize: 14,
    textAlign: "center",
    marginTop: spacing.sm,
    lineHeight: 21,
  },
});
