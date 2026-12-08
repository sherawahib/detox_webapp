import { router } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { gradientColors } from "@/components/ui/GradientSurface";
import { useTheme } from "@/hooks/useTheme";
import type { InvoiceSummary } from "@/lib/api";
import {
  formatCurrency,
  getInvoiceStatusColor,
  getInvoiceStatusLabel,
} from "@/lib/invoices";
import { formatDateTime } from "@/lib/wellness";
import { fonts, radius } from "@/constants/theme";

type Props = {
  invoice: InvoiceSummary;
};

export function InvoiceCard({ invoice }: Props) {
  const { colors } = useTheme();
  const statusColor = getInvoiceStatusColor(invoice.status);

  return (
    <Pressable
      onPress={() =>
        router.push({ pathname: "/invoice/[id]", params: { id: invoice.id } })
      }
      style={({ pressed }) => [pressed && styles.pressed]}
    >
      <LinearGradient
        colors={gradientColors("card", colors)}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.card, { borderColor: colors.borderLight }]}
      >
      <View style={styles.topRow}>
        <View>
          <Text style={[styles.number, { color: colors.navy }]}>{invoice.invoiceNumber}</Text>
          <Text style={[styles.date, { color: colors.skyMuted }]}>
            Issued {formatDateTime(invoice.issuedAt)}
          </Text>
        </View>
        <Text style={[styles.amount, { color: colors.teal }]}>
          {formatCurrency(invoice.amount)}
        </Text>
      </View>

      <Text style={[styles.desc, { color: colors.navy }]} numberOfLines={2}>
        {invoice.description}
      </Text>

      <View style={styles.footer}>
        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}18` }]}>
          <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {getInvoiceStatusLabel(invoice.status)}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.skyMuted} />
      </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 16,
    marginBottom: 10,
    overflow: "hidden",
  },
  pressed: { opacity: 0.92 },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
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
  amount: {
    fontFamily: fonts.displayMedium,
    fontSize: 20,
  },
  desc: {
    fontFamily: fonts.body,
    fontSize: 14,
    marginTop: 10,
    lineHeight: 20,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusText: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
  },
});
