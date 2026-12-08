import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import { ApiConnectionBanner } from "@/components/ApiConnectionBanner";
import { AssessmentHistoryList } from "@/components/profile/AssessmentHistoryList";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { PageTitle } from "@/components/ui/SectionHeader";
import { useTheme } from "@/hooks/useTheme";
import { api, type AssessmentSummary } from "@/lib/api";
import { checkApiConnection, formatApiError } from "@/lib/api-health";
import { fonts, spacing } from "@/constants/theme";

export default function HistoryScreen() {
  const { colors } = useTheme();
  const [assessments, setAssessments] = useState<AssessmentSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiUrl, setApiUrl] = useState<string | null>(null);

  const loadHistory = useCallback(async (forceReconnect = false) => {
    setLoading(true);
    setError(null);

    const health = await checkApiConnection(forceReconnect);
    setApiUrl(health.apiUrl);
    if (!health.ok) {
      setError(health.message);
      setLoading(false);
      return;
    }

    try {
      const { assessments: list } = await api.assessments();
      setAssessments(list);
    } catch (cause) {
      setError(formatApiError(cause));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory(false);
    }, [loadHistory]),
  );

  return (
    <Screen
      scroll
      inTabs
      padded={false}
      refreshing={loading}
      onRefresh={() => loadHistory(true)}
    >
      <PageTitle
        banner
        title="Result History"
        subtitle="Review your saved detox assessments and detailed results"
      />

      <View style={{ paddingHorizontal: spacing.lg }}>
        {error ? (
          <ApiConnectionBanner
            message={error}
            apiUrl={apiUrl ?? undefined}
            onRetry={() => loadHistory(true)}
          />
        ) : null}

        {loading && assessments.length === 0 ? (
          <Text
            style={{
              color: colors.skyMuted,
              fontFamily: fonts.body,
              fontSize: 14,
            }}
          >
            Loading result history…
          </Text>
        ) : (
          <AssessmentHistoryList assessments={assessments} />
        )}

        {!loading && assessments.length === 0 ? (
          <Button
            title="Take detox test"
            variant="secondary"
            onPress={() => router.push("/(tabs)/challenge/assessment")}
            style={{ marginTop: spacing.md }}
          />
        ) : null}
      </View>
    </Screen>
  );
}
