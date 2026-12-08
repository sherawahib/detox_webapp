import { useCallback, useState } from "react";
import { Text } from "react-native";
import { router, Stack } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { Screen } from "@/components/Screen";
import { DietPlanView } from "@/components/diet/DietPlanView";
import { Button } from "@/components/ui/Button";
import { useStackScreenOptions } from "@/hooks/useStackScreenOptions";
import { useTheme } from "@/hooks/useTheme";
import { api, type DietPlanPayload } from "@/lib/api";
import { fonts } from "@/constants/theme";

export default function DietPlanScreen() {
  const { colors } = useTheme();
  const stackOptions = useStackScreenOptions("My Diet Plan");
  const [data, setData] = useState<DietPlanPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      const { dietPlan } = await api.dietPlan();
      setData(dietPlan);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load();
    }, [load]),
  );

  return (
    <>
      <Stack.Screen options={{ ...stackOptions, headerBackTitle: "Back" }} />
      <Screen scroll>
        <Text
          style={{
            fontFamily: fonts.displayMedium,
            fontSize: 22,
            color: colors.navy,
            marginBottom: 8,
          }}
        >
          Live diet plan
        </Text>
        <Text
          style={{
            fontFamily: fonts.body,
            fontSize: 14,
            color: colors.skyMuted,
            marginBottom: 16,
            lineHeight: 20,
          }}
        >
          Personalized detox nutrition based on your latest assessment toxic
          level. Your care team can update this plan anytime.
        </Text>

        {loading ? (
          <Text style={{ color: colors.skyMuted, fontFamily: fonts.body }}>
            Loading your diet plan…
          </Text>
        ) : data ? (
          <DietPlanView data={data} />
        ) : (
          <>
            <Text style={{ color: colors.skyMuted, fontFamily: fonts.body, lineHeight: 20 }}>
              Complete a detox assessment first. Your suggested diet plan will
              appear here based on your toxic load score.
            </Text>
            <Button
              title="Take detox assessment"
              onPress={() => router.push("/(tabs)/challenge/assessment")}
              style={{ marginTop: 16 }}
            />
          </>
        )}
      </Screen>
    </>
  );
}
