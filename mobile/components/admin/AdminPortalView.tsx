import { useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { WebView } from "react-native-webview";
import { PRODUCTION_API_URL } from "@/lib/config";
import { useTheme } from "@/hooks/useTheme";
import type { ThemeColors } from "@/constants/theme";
import { fonts } from "@/constants/theme";

type Credentials = {
  username: string;
  password: string;
};

type Props = {
  credentials: Credentials | null;
  onAuthenticated: () => void;
  onLoginError: (message: string) => void;
};

function buildLoginScript(credentials: Credentials | null): string {
  if (!credentials) return "true;";

  const username = JSON.stringify(credentials.username);
  const password = JSON.stringify(credentials.password);

  return `
    (function () {
      if (!window.location.pathname.startsWith('/portal/login')) return true;
      fetch('/api/portal/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: ${username}, password: ${password} })
      })
        .then(async function (response) {
          if (!response.ok) {
            var data = await response.json().catch(function () { return {}; });
            window.ReactNativeWebView.postMessage(JSON.stringify({
              type: 'LOGIN_ERROR',
              message: data.error || 'Invalid admin credentials'
            }));
            return;
          }
          window.location.replace('/portal/patients');
        })
        .catch(function () {
          window.ReactNativeWebView.postMessage(JSON.stringify({
            type: 'LOGIN_ERROR',
            message: 'Could not connect to the admin portal'
          }));
        });
      return true;
    })();
  `;
}

export function AdminPortalView({
  credentials,
  onAuthenticated,
  onLoginError,
}: Props) {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [loading, setLoading] = useState(true);
  const loginScript = useMemo(
    () => buildLoginScript(credentials),
    [credentials],
  );

  return (
    <View style={styles.root}>
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.teal} />
          <Text style={styles.loadingText}>Opening secure admin portal…</Text>
        </View>
      ) : null}

      <WebView
        source={{ uri: `${PRODUCTION_API_URL}/portal/login` }}
        style={styles.webView}
        sharedCookiesEnabled
        thirdPartyCookiesEnabled
        javaScriptEnabled
        domStorageEnabled
        injectedJavaScriptBeforeContentLoaded={loginScript}
        onLoadEnd={() => setLoading(false)}
        onNavigationStateChange={({ url }) => {
          if (url.includes("/portal/") && !url.includes("/portal/login")) {
            onAuthenticated();
          }
        }}
        onMessage={(event) => {
          try {
            const data = JSON.parse(event.nativeEvent.data) as {
              type?: string;
              message?: string;
            };
            if (data.type === "LOGIN_ERROR") {
              onLoginError(data.message ?? "Invalid admin credentials");
            }
          } catch {
            onLoginError("Could not sign in to the admin portal");
          }
        }}
        onError={() => onLoginError("Could not load the admin portal")}
        setSupportMultipleWindows={false}
        allowsBackForwardNavigationGestures
      />
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
    },
    webView: {
      flex: 1,
      backgroundColor: colors.background,
    },
    loading: {
      ...StyleSheet.absoluteFillObject,
      zIndex: 2,
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      backgroundColor: colors.background,
    },
    loadingText: {
      fontFamily: fonts.bodyMedium,
      fontSize: 14,
      color: colors.skyMuted,
    },
  });
}
