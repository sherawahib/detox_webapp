import { useCallback, useEffect, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { StyleSheet, Text, View } from "react-native";
import { Stack, router } from "expo-router";
import { Screen } from "@/components/Screen";
import { ApiConnectionBanner } from "@/components/ApiConnectionBanner";
import { AssessmentHistoryList } from "@/components/profile/AssessmentHistoryList";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useTheme } from "@/hooks/useTheme";
import { useStackScreenOptions } from "@/hooks/useStackScreenOptions";
import { useAuth } from "@/lib/auth-store";
import { api, type AssessmentSummary } from "@/lib/api";
import { checkApiConnection, formatApiError } from "@/lib/api-health";
import { fonts } from "@/constants/theme";

export default function ProfileScreen() {
  const patient = useAuth((s) => s.patient);
  const setPatient = useAuth((s) => s.setPatient);
  const { colors } = useTheme();
  const stackOptions = useStackScreenOptions("My Profile");
  const [firstName, setFirstName] = useState(patient?.firstName ?? "");
  const [lastName, setLastName] = useState(patient?.lastName ?? "");
  const [phone, setPhone] = useState(patient?.phone ?? "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [assessments, setAssessments] = useState<AssessmentSummary[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [apiUrl, setApiUrl] = useState<string | null>(null);

  const loadHistory = useCallback(async (forceReconnect = false) => {
    setHistoryLoading(true);
    setHistoryError(null);
    const health = await checkApiConnection(forceReconnect);
    setApiUrl(health.apiUrl);
    if (!health.ok) {
      setHistoryError(health.message);
      setHistoryLoading(false);
      return;
    }
    try {
      const { assessments: list } = await api.assessments();
      setAssessments(list);
    } catch (e) {
      setHistoryError(formatApiError(e));
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory(false);
    }, [loadHistory]),
  );

  useEffect(() => {
    setFirstName(patient?.firstName ?? "");
    setLastName(patient?.lastName ?? "");
    setPhone(patient?.phone ?? "");
  }, [patient]);

  async function save() {
    setLoading(true);
    try {
      const { patient: updated } = await api.updateProfile({
        firstName,
        lastName,
        phone,
      });
      setPatient(updated);
      setMessage("Profile updated");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Update failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Stack.Screen options={{ ...stackOptions, headerBackTitle: "Back" }} />
      <Screen scroll>
        <Text style={[styles.sectionHeading, { color: colors.navy }]}>Personal details</Text>
        <Input label="First name" value={firstName} onChangeText={setFirstName} />
        <Input label="Last name" value={lastName} onChangeText={setLastName} />
        <Input label="Email" value={patient?.email ?? ""} editable={false} />
        <Input label="Phone" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        {message ? <Text style={[styles.msg, { color: colors.teal }]}>{message}</Text> : null}
        <Button title="Save Changes" onPress={save} loading={loading} />

        <View style={styles.historyHeader}>
          <Text style={[styles.sectionHeading, { color: colors.navy }]}>Test history</Text>
          <Text style={[styles.historySub, { color: colors.skyMuted }]}>
            Complete records with date, time, scores, and every answer
          </Text>
        </View>

        {historyError ? (
          <ApiConnectionBanner
            message={historyError}
            apiUrl={apiUrl ?? undefined}
            onRetry={() => loadHistory(true)}
          />
        ) : null}

        {historyLoading ? (
          <Text style={[styles.historySub, { color: colors.skyMuted }]}>Loading tests…</Text>
        ) : (
          <AssessmentHistoryList assessments={assessments} />
        )}

        {!historyLoading && assessments.length === 0 && (
          <Button
            title="Take detox test"
            variant="secondary"
            onPress={() => router.push("/(tabs)/challenge/assessment")}
            style={{ marginTop: 16 }}
          />
        )}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  sectionHeading: {
    fontFamily: fonts.displayMedium,
    fontSize: 20,
    marginTop: 8,
    marginBottom: 12,
  },
  msg: { marginBottom: 12, fontFamily: fonts.bodyBold },
  historyHeader: { marginTop: 28, marginBottom: 12 },
  historySub: {
    fontFamily: fonts.body,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
});
