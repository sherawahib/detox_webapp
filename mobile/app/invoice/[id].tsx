import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { Screen } from "@/components/Screen";
import { InvoiceDetailView } from "@/components/invoices/InvoiceDetailView";
import { useStackScreenOptions } from "@/hooks/useStackScreenOptions";
import { useTheme } from "@/hooks/useTheme";
import { api, type InvoiceDetail } from "@/lib/api";
import { fonts } from "@/constants/theme";

export default function InvoiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const stackOptions = useStackScreenOptions("Invoice");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const data = await api.invoice(id);
      setInvoice(data.invoice);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load invoice");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <Stack.Screen options={{ ...stackOptions, headerBackTitle: "Invoices" }} />
      <Screen scroll>
        {loading ? (
          <View style={{ paddingVertical: 48, alignItems: "center" }}>
            <ActivityIndicator size="large" color={colors.teal} />
          </View>
        ) : error ? (
          <Text style={{ color: colors.error, fontFamily: fonts.body }}>{error}</Text>
        ) : invoice ? (
          <InvoiceDetailView
            invoice={invoice}
            onUpdated={(updated) => setInvoice(updated)}
          />
        ) : null}
      </Screen>
    </>
  );
}
