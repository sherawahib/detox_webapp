import { useCallback, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Button } from "@/components/ui/Button";
import { useTheme } from "@/hooks/useTheme";
import { api, type InvoiceDetail } from "@/lib/api";
import {
  formatCurrency,
  getInvoiceStatusColor,
  getInvoiceStatusLabel,
} from "@/lib/invoices";
import { formatDateTime } from "@/lib/wellness";
import { fonts, radius, spacing } from "@/constants/theme";

type Props = {
  invoice: InvoiceDetail;
  onUpdated: (invoice: InvoiceDetail) => void;
};

export function InvoiceDetailView({ invoice, onUpdated }: Props) {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const statusColor = getInvoiceStatusColor(invoice.status);

  const reportPayment = useCallback(async () => {
    setLoading(true);
    setMessage("");
    try {
      const { invoice: updated } = await api.reportInvoicePayment(invoice.id);
      onUpdated({ ...invoice, ...updated });
      setMessage("Payment reported. The clinic will confirm once received.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Could not report payment");
    } finally {
      setLoading(false);
    }
  }, [invoice, onUpdated]);

  return (
    <View style={styles.wrap}>
      <LinearGradient
        colors={[colors.navyDark, colors.gradientStart, colors.teal]}
        style={styles.hero}
      >
        <Text style={styles.heroEyebrow}>Invoice</Text>
        <Text style={styles.heroNumber}>{invoice.invoiceNumber}</Text>
        <Text style={styles.heroAmount}>{formatCurrency(invoice.amount)}</Text>
        <View style={[styles.heroBadge, { backgroundColor: `${statusColor}33` }]}>
          <Text style={[styles.heroBadgeText, { color: "#fff" }]}>
            {getInvoiceStatusLabel(invoice.status)}
          </Text>
        </View>
      </LinearGradient>

      <View style={[styles.block, { backgroundColor: colors.card, borderColor: colors.borderLight }]}>
        <DetailRow label="Issued" value={formatDateTime(invoice.issuedAt)} colors={colors} />
        {invoice.dueAt ? (
          <DetailRow label="Due" value={formatDateTime(invoice.dueAt)} colors={colors} />
        ) : null}
        {invoice.patientPaidAt ? (
          <DetailRow
            label="You reported payment"
            value={formatDateTime(invoice.patientPaidAt)}
            colors={colors}
          />
        ) : null}
        {invoice.paidAt ? (
          <DetailRow
            label="Confirmed paid"
            value={formatDateTime(invoice.paidAt)}
            colors={colors}
          />
        ) : null}
      </View>

      {invoice.session && (
        <View style={[styles.block, { backgroundColor: colors.card, borderColor: colors.borderLight }]}>
          <Text style={[styles.blockTitle, { color: colors.navy }]}>Linked session</Text>
          <Text style={[styles.blockBody, { color: colors.skyMuted }]}>
            {formatDateTime(invoice.session.scheduledAt)} · {invoice.session.durationMins} min
          </Text>
        </View>
      )}

      <Text style={[styles.sectionTitle, { color: colors.navy }]}>Line items</Text>
      {invoice.items.map((item, index) => (
        <View
          key={`${item.label}-${index}`}
          style={[styles.lineItem, { backgroundColor: colors.card, borderColor: colors.borderLight }]}
        >
          <Text style={[styles.lineLabel, { color: colors.navy }]}>{item.label}</Text>
          <Text style={[styles.lineAmount, { color: colors.teal }]}>
            {formatCurrency(item.amount)}
          </Text>
        </View>
      ))}

      <View style={[styles.totalRow, { borderColor: colors.borderLight }]}>
        <Text style={[styles.totalLabel, { color: colors.navy }]}>Total due</Text>
        <Text style={[styles.totalAmount, { color: colors.teal }]}>
          {formatCurrency(invoice.amount)}
        </Text>
      </View>

      {invoice.status === "pending" && (
        <View style={[styles.actionBox, { backgroundColor: `${colors.teal}10`, borderColor: colors.borderLight }]}>
          <Ionicons name="card-outline" size={22} color={colors.teal} />
          <Text style={[styles.actionCopy, { color: colors.skyMuted }]}>
            After you pay at the clinic or via their payment method, tap below so
            the doctor can confirm and mark your invoice as paid.
          </Text>
        </View>
      )}

      {invoice.status === "pending" && (
        <Button
          title={loading ? "Submitting…" : "I've paid this invoice"}
          onPress={reportPayment}
          loading={loading}
          style={{ marginTop: spacing.md }}
        />
      )}

      {invoice.status === "payment_submitted" && (
        <View style={[styles.actionBox, { backgroundColor: `${colors.warning}14`, borderColor: colors.borderLight }]}>
          <Ionicons name="time-outline" size={22} color={colors.warning} />
          <Text style={[styles.actionCopy, { color: colors.skyMuted }]}>
            Payment submitted — waiting for the clinic to confirm. You'll see
            "Paid" here once the doctor marks it complete.
          </Text>
        </View>
      )}

      {invoice.status === "paid" && (
        <View style={[styles.actionBox, { backgroundColor: `${colors.success}14`, borderColor: colors.borderLight }]}>
          <Ionicons name="checkmark-circle" size={22} color={colors.success} />
          <Text style={[styles.actionCopy, { color: colors.skyMuted }]}>
            This invoice has been paid and confirmed by Health Challenge Test clinic.
          </Text>
        </View>
      )}

      {message ? (
        <Text style={[styles.message, { color: colors.teal }]}>{message}</Text>
      ) : null}
    </View>
  );
}

function DetailRow({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: { skyMuted: string; navy: string };
}) {
  return (
    <View style={styles.detailRow}>
      <Text style={[styles.detailLabel, { color: colors.skyMuted }]}>{label}</Text>
      <Text style={[styles.detailValue, { color: colors.navy }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  hero: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    alignItems: "center",
  },
  heroEyebrow: {
    fontFamily: fonts.bodyBold,
    fontSize: 11,
    color: "rgba(255,255,255,0.85)",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  heroNumber: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    color: "#fff",
    marginTop: 8,
  },
  heroAmount: {
    fontFamily: fonts.display,
    fontSize: 42,
    color: "#fff",
    marginTop: 4,
  },
  heroBadge: {
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.full,
  },
  heroBadgeText: {
    fontFamily: fonts.bodyBold,
    fontSize: 12,
  },
  block: {
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  blockTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
  },
  blockBody: {
    fontFamily: fonts.body,
    fontSize: 14,
    marginTop: 4,
  },
  sectionTitle: {
    fontFamily: fonts.displayMedium,
    fontSize: 18,
    marginTop: 8,
  },
  lineItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 14,
    marginBottom: 8,
  },
  lineLabel: {
    fontFamily: fonts.body,
    fontSize: 14,
    flex: 1,
  },
  lineAmount: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    paddingTop: 14,
    marginTop: 4,
  },
  totalLabel: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
  },
  totalAmount: {
    fontFamily: fonts.displayMedium,
    fontSize: 24,
  },
  actionBox: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginTop: spacing.md,
    alignItems: "flex-start",
  },
  actionCopy: {
    flex: 1,
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
  },
  message: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    textAlign: "center",
    marginTop: 8,
  },
  detailRow: { gap: 2 },
  detailLabel: {
    fontFamily: fonts.body,
    fontSize: 12,
  },
  detailValue: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
  },
});
