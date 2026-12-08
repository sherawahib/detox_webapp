import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { Stack } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Screen } from "@/components/Screen";
import { InvoiceCard } from "@/components/invoices/InvoiceCard";
import { useStackScreenOptions } from "@/hooks/useStackScreenOptions";
import { useTheme } from "@/hooks/useTheme";
import { api, type InvoiceSummary } from "@/lib/api";
import { fonts } from "@/constants/theme";

export default function InvoicesScreen() {
  const { colors } = useTheme();
  const stackOptions = useStackScreenOptions("My Invoices");
  const [invoices, setInvoices] = useState<InvoiceSummary[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { invoices: list } = await api.invoices();
      setInvoices(list);
    } catch {
      /* offline */
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const pending = invoices.filter((i) => i.status === "pending").length;
  const awaitingConfirm = invoices.filter((i) => i.status === "payment_submitted").length;

  return (
    <>
      <Stack.Screen options={{ ...stackOptions, headerBackTitle: "Back" }} />
      <Screen scroll>
        <Text style={{ fontFamily: fonts.displayMedium, fontSize: 22, color: colors.navy, marginBottom: 8 }}>
          Invoices
        </Text>
        <Text style={{ fontFamily: fonts.body, fontSize: 14, color: colors.skyMuted, marginBottom: 16, lineHeight: 20 }}>
          View session invoices, report when you've paid, and track when the clinic confirms payment.
        </Text>

        {!loading && (pending > 0 || awaitingConfirm > 0) && (
          <View style={{ flexDirection: "row", gap: 8, marginBottom: 16, flexWrap: "wrap" }}>
            {pending > 0 && (
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: colors.teal }}>
                {pending} awaiting payment
              </Text>
            )}
            {awaitingConfirm > 0 && (
              <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: colors.warning }}>
                {awaitingConfirm} awaiting clinic confirmation
              </Text>
            )}
          </View>
        )}

        {loading ? (
          <Text style={{ color: colors.skyMuted, fontFamily: fonts.body }}>Loading invoices…</Text>
        ) : invoices.length === 0 ? (
          <Text style={{ color: colors.skyMuted, fontFamily: fonts.body }}>
            No invoices yet.
            {/* was: Invoices are created for booked detox sessions — re-enable when MOBILE_FEATURES.booking is true */}
          </Text>
        ) : (
          invoices.map((invoice) => <InvoiceCard key={invoice.id} invoice={invoice} />)
        )}
      </Screen>
    </>
  );
}
