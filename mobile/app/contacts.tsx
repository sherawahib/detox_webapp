import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { Stack } from "expo-router";
import * as Contacts from "expo-contacts";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { useStackScreenOptions } from "@/hooks/useStackScreenOptions";
import { useTheme } from "@/hooks/useTheme";
import type { ThemeColors } from "@/constants/theme";

type ContactRow = { id: string; name: string; phone?: string };

export default function ContactsScreen() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const stackOptions = useStackScreenOptions("Contacts");
  const [contacts, setContacts] = useState<ContactRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function importContacts() {
    setError("");
    setLoading(true);
    try {
      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== "granted") {
        setError("Permission denied. Enable contacts in device settings.");
        return;
      }

      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Name],
      });

      const rows: ContactRow[] = data
        .filter((c) => c.name && c.phoneNumbers?.length)
        .slice(0, 100)
        .map((c) => ({
          id: c.id ?? c.name ?? String(Math.random()),
          name: c.name ?? "Unknown",
          phone: c.phoneNumbers?.[0]?.number,
        }));

      setContacts(rows);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load contacts");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Stack.Screen options={{ ...stackOptions, headerBackTitle: "Back" }} />
      <Screen padded={false}>
        <View style={styles.header}>
          <Text style={styles.sub}>
            Import contacts to invite friends to the Health Challenge Test detox challenge.
          </Text>
          <Button title="Import from Phone" onPress={importContacts} loading={loading} />
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>

        <FlatList
          data={contacts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>No contacts imported yet.</Text>
          }
          renderItem={({ item }) => (
            <View style={styles.row}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
              </View>
              <View>
                <Text style={styles.name}>{item.name}</Text>
                {item.phone ? <Text style={styles.phone}>{item.phone}</Text> : null}
              </View>
            </View>
          )}
        />
      </Screen>
    </>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    header: {
      padding: 20,
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    sub: { fontSize: 14, color: colors.skyMuted, marginBottom: 16, lineHeight: 20 },
    error: { color: colors.error, marginTop: 12 },
    list: { padding: 16 },
    empty: { textAlign: "center", color: colors.skyMuted, marginTop: 40 },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    avatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.surfaceMuted,
      alignItems: "center",
      justifyContent: "center",
    },
    avatarText: { fontSize: 18, fontWeight: "700", color: colors.teal },
    name: { fontSize: 16, fontWeight: "600", color: colors.navy },
    phone: { fontSize: 13, color: colors.skyMuted, marginTop: 2 },
  });
}
