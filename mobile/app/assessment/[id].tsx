import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { Screen } from "@/components/Screen";
import { AssessmentResultDetail } from "@/components/profile/AssessmentResultDetail";
import { useStackScreenOptions } from "@/hooks/useStackScreenOptions";
import { useTheme } from "@/hooks/useTheme";
import { api, type AssessmentResults, type AssessmentSummary } from "@/lib/api";
import { fonts } from "@/constants/theme";

export default function AssessmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const stackOptions = useStackScreenOptions("Test Results");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assessment, setAssessment] = useState<AssessmentSummary | null>(null);
  const [results, setResults] = useState<AssessmentResults | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError("");
    try {
      const data = await api.assessment(id);
      setAssessment(data.assessment);
      setResults(data.results);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load results");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <>
      <Stack.Screen options={{ ...stackOptions, headerBackTitle: "Profile" }} />
      <Screen scroll>
        {loading ? (
          <View style={{ paddingVertical: 48, alignItems: "center" }}>
            <ActivityIndicator size="large" color={colors.teal} />
          </View>
        ) : error ? (
          <Text style={{ color: colors.error, fontFamily: fonts.body }}>{error}</Text>
        ) : assessment && results ? (
          <AssessmentResultDetail assessment={assessment} results={results} />
        ) : null}
      </Screen>
    </>
  );
}
