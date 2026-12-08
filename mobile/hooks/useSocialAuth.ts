import * as AppleAuthentication from "expo-apple-authentication";
import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";
import { useCallback, useEffect, useState } from "react";
import { Alert, Platform } from "react-native";
import { useAuth } from "@/lib/auth-store";

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
const GOOGLE_ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;

export function isGoogleAuthConfiguredForPlatform() {
  if (Platform.OS === "ios") {
    return Boolean(GOOGLE_IOS_CLIENT_ID || GOOGLE_WEB_CLIENT_ID);
  }
  if (Platform.OS === "android") {
    return Boolean(GOOGLE_ANDROID_CLIENT_ID || GOOGLE_WEB_CLIENT_ID);
  }
  return Boolean(GOOGLE_WEB_CLIENT_ID);
}

function getGoogleAuthConfig() {
  if (!isGoogleAuthConfiguredForPlatform()) return null;

  const web = GOOGLE_WEB_CLIENT_ID;
  return {
    clientId: web,
    iosClientId: GOOGLE_IOS_CLIENT_ID ?? web,
    androidClientId: GOOGLE_ANDROID_CLIENT_ID ?? web,
  };
}

async function completeSocialLogin(
  loginWithSocial: (
    provider: "google" | "apple",
    idToken: string,
    name?: { firstName?: string; lastName?: string },
  ) => Promise<void>,
  provider: "google" | "apple",
  idToken: string,
  onSuccess: (() => void) | undefined,
  name?: { firstName?: string; lastName?: string },
) {
  await loginWithSocial(provider, idToken, name);
  onSuccess?.();
}

/** Only mount this from a child component when Google OAuth is configured. */
export function useGoogleAuth(onSuccess?: () => void) {
  const loginWithSocial = useAuth((s) => s.loginWithSocial);
  const config = getGoogleAuthConfig()!;
  const [loading, setLoading] = useState(false);

  const [googleRequest, googleResponse, promptGoogle] = Google.useIdTokenAuthRequest(config);

  const finishGoogle = useCallback(
    async (idToken: string) => {
      setLoading(true);
      try {
        await completeSocialLogin(loginWithSocial, "google", idToken, onSuccess);
        return true;
      } catch (e) {
        Alert.alert(
          "Sign-in failed",
          e instanceof Error ? e.message : "Could not complete Google sign-in",
        );
        return false;
      } finally {
        setLoading(false);
      }
    },
    [loginWithSocial, onSuccess],
  );

  useEffect(() => {
    if (!googleResponse) return;
    if (googleResponse.type === "success") {
      const idToken = googleResponse.params.id_token;
      if (idToken) void finishGoogle(idToken);
      return;
    }
    if (googleResponse.type === "cancel" || googleResponse.type === "dismiss") {
      setLoading(false);
    }
  }, [googleResponse, finishGoogle]);

  const signInWithGoogle = useCallback(async () => {
    if (!googleRequest) {
      Alert.alert("Google sign-in", "Google sign-in is still loading. Try again in a moment.");
      return false;
    }
    setLoading(true);
    try {
      const result = await promptGoogle();
      if (result?.type === "cancel" || result?.type === "dismiss") {
        setLoading(false);
      }
      return true;
    } catch {
      setLoading(false);
      return false;
    }
  }, [googleRequest, promptGoogle]);

  return { loading, signInWithGoogle };
}

export function useAppleAuth(onSuccess?: () => void) {
  const loginWithSocial = useAuth((s) => s.loginWithSocial);
  const [loading, setLoading] = useState(false);
  const [appleAvailable, setAppleAvailable] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "ios") return;
    AppleAuthentication.isAvailableAsync().then(setAppleAvailable);
  }, []);

  const signInWithApple = useCallback(async () => {
    if (Platform.OS !== "ios") {
      Alert.alert("Apple sign-in", "Apple sign-in is available on iOS devices.");
      return false;
    }
    if (!appleAvailable) {
      Alert.alert(
        "Apple sign-in",
        "Sign in with Apple requires an iOS device or development build.",
      );
      return false;
    }

    setLoading(true);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      if (!credential.identityToken) {
        throw new Error("Apple did not return a sign-in token");
      }

      await completeSocialLogin(
        loginWithSocial,
        "apple",
        credential.identityToken,
        onSuccess,
        {
          firstName: credential.fullName?.givenName ?? undefined,
          lastName: credential.fullName?.familyName ?? undefined,
        },
      );
      return true;
    } catch (e) {
      if (
        e &&
        typeof e === "object" &&
        "code" in e &&
        e.code === "ERR_REQUEST_CANCELED"
      ) {
        return false;
      }
      Alert.alert(
        "Apple sign-in failed",
        e instanceof Error ? e.message : "Could not sign in with Apple",
      );
      return false;
    } finally {
      setLoading(false);
    }
  }, [appleAvailable, loginWithSocial, onSuccess]);

  return {
    loading,
    appleAvailable: Platform.OS === "ios" && appleAvailable,
    signInWithApple,
  };
}

export function showGoogleNotConfiguredAlert() {
  Alert.alert(
    "Google sign-in",
    "Google OAuth is not configured yet. Add EXPO_PUBLIC_GOOGLE_* client IDs to mobile/.env, or use email sign-in.",
  );
}
