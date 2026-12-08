import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/hooks/useTheme";
import { fonts, radius } from "@/constants/theme";

type Props = {
  latitude: number;
  longitude: number;
  title: string;
  description?: string;
  addressLine?: string;
};

export function ClinicMap({ latitude, longitude, title, addressLine }: Props) {
  const { colors } = useTheme();
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;

  return (
    <View style={[styles.wrap, { borderColor: colors.borderLight, backgroundColor: colors.accentSoft }]}>
      <Ionicons name="location" size={40} color={colors.teal} />
      <Text style={[styles.title, { color: colors.navy }]}>{title}</Text>
      {addressLine ? (
        <Text style={[styles.address, { color: colors.skyMuted }]}>{addressLine}</Text>
      ) : null}
      <Text style={[styles.hint, { color: colors.skyMuted }]}>
        Interactive map is available in the mobile app. Open in Google Maps below.
      </Text>
      <Pressable
        onPress={() => Linking.openURL(mapsUrl)}
        style={[styles.btn, { backgroundColor: colors.teal }]}
      >
        <Text style={styles.btnText}>Open in Google Maps</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    height: 340,
    borderRadius: radius.xl,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 10,
  },
  title: {
    fontFamily: fonts.displayMedium,
    fontSize: 18,
    textAlign: "center",
  },
  address: {
    fontFamily: fonts.body,
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  hint: {
    fontFamily: fonts.body,
    fontSize: 13,
    textAlign: "center",
    lineHeight: 18,
    marginTop: 4,
  },
  btn: {
    marginTop: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: radius.lg,
  },
  btnText: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
    color: "#fff",
  },
});
