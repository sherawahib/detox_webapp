import { Text } from "react-native";
import { Stack } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Screen } from "@/components/Screen";
import { DoctorMessageThread } from "@/components/doctor/DoctorMessageThread";
import { useStackScreenOptions } from "@/hooks/useStackScreenOptions";
import { useTheme } from "@/hooks/useTheme";
import { fonts } from "@/constants/theme";

export default function DoctorMessagesScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const stackOptions = useStackScreenOptions("Message care team");

  return (
    <>
      <Stack.Screen options={{ ...stackOptions, headerBackTitle: "Back" }} />
      <Screen>
        <Text
          style={{
            fontFamily: fonts.displayMedium,
            fontSize: 22,
            color: colors.navy,
            marginBottom: 8,
          }}
        >
          Message care team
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
          Ask questions about your assessment, detox plan, or next steps. The
          care team will reply here in the app.
        </Text>
        <DoctorMessageThread bottomInset={Math.max(insets.bottom, 8)} />
      </Screen>
    </>
  );
}
