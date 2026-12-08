import { LinearGradient } from "expo-linear-gradient";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { gradientColors } from "@/components/ui/GradientSurface";
import { useTheme } from "@/hooks/useTheme";
import {
  isGoogleAuthConfiguredForPlatform,
  showGoogleNotConfiguredAlert,
  useAppleAuth,
  useGoogleAuth,
} from "@/hooks/useSocialAuth";
import { fonts, radius } from "@/constants/theme";

type Props = {
  mode?: "signin" | "signup";
  onSuccess?: () => void;
};

export function SocialAuthDivider() {
  const { colors } = useTheme();
  return (
    <View style={dividerStyles.row}>
      <View style={[dividerStyles.line, { backgroundColor: colors.borderLight }]} />
      <Text style={[dividerStyles.label, { color: colors.skyMuted }]}>or continue with</Text>
      <View style={[dividerStyles.line, { backgroundColor: colors.borderLight }]} />
    </View>
  );
}

function GoogleSignInButton({
  mode,
  onSuccess,
  disabled,
}: {
  mode: "signin" | "signup";
  onSuccess?: () => void;
  disabled: boolean;
}) {
  const { colors } = useTheme();
  const { loading, signInWithGoogle } = useGoogleAuth(onSuccess);
  const action = mode === "signup" ? "Sign up" : "Sign in";

  return (
    <Pressable
      onPress={() => void signInWithGoogle()}
      disabled={disabled || loading}
      style={({ pressed }) => [pressed && styles.pressed, (disabled || loading) && styles.disabled]}
      accessibilityRole="button"
      accessibilityLabel={`${action} with Google`}
    >
      <LinearGradient
        colors={gradientColors("surface", colors)}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.button, { borderColor: colors.borderLight }]}
      >
        {loading ? (
          <ActivityIndicator size="small" color="#4285F4" />
        ) : (
          <Ionicons name="logo-google" size={20} color="#4285F4" />
        )}
        <Text style={[styles.buttonText, { color: colors.navy }]}>{action} with Google</Text>
      </LinearGradient>
    </Pressable>
  );
}

function GoogleSignInPlaceholder({
  mode,
  disabled,
}: {
  mode: "signin" | "signup";
  disabled: boolean;
}) {
  const { colors } = useTheme();
  const action = mode === "signup" ? "Sign up" : "Sign in";

  return (
    <Pressable
      onPress={showGoogleNotConfiguredAlert}
      disabled={disabled}
      style={({ pressed }) => [pressed && styles.pressed, disabled && styles.disabled]}
      accessibilityRole="button"
      accessibilityLabel={`${action} with Google`}
    >
      <LinearGradient
        colors={gradientColors("surface", colors)}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.button, { borderColor: colors.borderLight }]}
      >
        <Ionicons name="logo-google" size={20} color="#4285F4" />
        <Text style={[styles.buttonText, { color: colors.navy }]}>{action} with Google</Text>
      </LinearGradient>
    </Pressable>
  );
}

export function SocialAuthButtons({ mode = "signin", onSuccess }: Props) {
  const { colors } = useTheme();
  const googleConfigured = isGoogleAuthConfiguredForPlatform();
  const { loading: appleLoading, appleAvailable, signInWithApple } = useAppleAuth(onSuccess);
  const action = mode === "signup" ? "Sign up" : "Sign in";
  const busy = appleLoading;

  return (
    <View style={styles.wrap}>
      <SocialAuthDivider />

      {googleConfigured ? (
        <GoogleSignInButton mode={mode} onSuccess={onSuccess} disabled={busy} />
      ) : (
        <GoogleSignInPlaceholder mode={mode} disabled={busy} />
      )}

      {(Platform.OS === "ios" || appleAvailable) && (
        <Pressable
          onPress={() => void signInWithApple()}
          disabled={busy}
          style={({ pressed }) => [
            styles.button,
            styles.appleButton,
            pressed && styles.pressed,
            busy && styles.disabled,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`${action} with Apple`}
        >
          {appleLoading ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <Ionicons name="logo-apple" size={22} color="#ffffff" />
          )}
          <Text style={[styles.buttonText, styles.appleText]}>{action} with Apple</Text>
        </Pressable>
      )}

      {!googleConfigured ? (
        <Text style={[styles.hint, { color: colors.skyMuted }]}>
          Configure Google OAuth in mobile/.env to enable Google sign-in.
        </Text>
      ) : null}
    </View>
  );
}

const dividerStyles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 16,
  },
  line: { flex: 1, height: 1 },
  label: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    textTransform: "lowercase",
  },
});

const styles = StyleSheet.create({
  wrap: { marginTop: 4 },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    minHeight: 50,
    borderRadius: radius.full,
    borderWidth: 1,
    marginBottom: 10,
    paddingHorizontal: 16,
    overflow: "hidden",
  },
  appleButton: {
    backgroundColor: "#000000",
    borderColor: "#000000",
  },
  buttonText: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
  },
  appleText: {
    color: "#ffffff",
  },
  pressed: { opacity: 0.88 },
  disabled: { opacity: 0.65 },
  hint: {
    fontFamily: fonts.body,
    fontSize: 11,
    textAlign: "center",
    marginTop: 4,
    lineHeight: 16,
  },
});
