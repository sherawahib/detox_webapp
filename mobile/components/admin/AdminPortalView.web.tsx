import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/hooks/useTheme";
import { fonts } from "@/constants/theme";

type Credentials = { username: string; password: string };

type Props = {
  credentials: Credentials | null;
  onAuthenticated: () => void;
  onLoginError: (message: string) => void;
};

/**
 * On web the portal is embedded in an iframe. The session cookie (`portal_session`,
 * SameSite=Lax) is only kept when the portal is served from the SAME origin as the
 * app. The web deployment proxies `/portal`, `/api` and `/_next` to the backend so
 * those requests are first-party — that's why we use relative paths here.
 */
const LOGIN_ENDPOINT = "/api/portal/auth/login";
const PORTAL_HOME = "/portal/patients";
const PORTAL_LOGIN = "/portal/login";

function isLocalDev(): boolean {
  if (typeof window === "undefined") return false;
  const { hostname } = window.location;
  return hostname === "localhost" || hostname === "127.0.0.1";
}

export function AdminPortalView({
  credentials,
  onAuthenticated,
  onLoginError,
}: Props) {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(true);
  const [src, setSrc] = useState<string | null>(null);
  const authNotified = useRef(false);
  // Runs the sign-in exactly once. Without this guard, `onAuthenticated`
  // clears the pending credentials, the effect re-runs with `credentials`
  // now null, and the iframe gets reset back to the login page — which looks
  // like a second sign-in prompt.
  const startedRef = useRef(false);

  useEffect(() => {
    // Already signed in (or in progress) — never reset the embedded portal.
    if (startedRef.current) return;

    let cancelled = false;

    async function signInAndEmbed() {
      // Wait for credentials to arrive; only fall back to the portal's own
      // login form if we truly have none.
      if (!credentials) {
        if (!cancelled) setSrc(PORTAL_LOGIN);
        return;
      }

      startedRef.current = true;

      try {
        const response = await fetch(LOGIN_ENDPOINT, {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(credentials),
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          if (!cancelled) onLoginError(data.error || "Invalid admin credentials");
          return;
        }

        if (!cancelled) {
          setSrc(PORTAL_HOME);
          if (!authNotified.current) {
            authNotified.current = true;
            onAuthenticated();
          }
        }
      } catch {
        if (!cancelled) onLoginError("Could not connect to the admin portal");
      }
    }

    void signInAndEmbed();
    return () => {
      cancelled = true;
    };
  }, [credentials, onAuthenticated, onLoginError]);

  if (isLocalDev()) {
    return (
      <View style={styles.root}>
        <View style={styles.notice}>
          <Text style={[styles.title, { color: colors.navy }]}>Admin Portal</Text>
          <Text style={[styles.body, { color: colors.skyMuted }]}>
            The embedded admin portal is only available on the deployed web build
            (the portal proxy is not configured for local dev).
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.root}>
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={colors.teal} />
          <Text style={[styles.loadingText, { color: colors.skyMuted }]}>
            Opening secure admin portal…
          </Text>
        </View>
      ) : null}

      {src ? (
        <iframe
          src={src}
          title="Admin Portal"
          onLoad={() => setLoading(false)}
          style={{
            border: "none",
            width: "100%",
            height: "100%",
            flex: 1,
            backgroundColor: colors.background,
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  loading: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 2,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontFamily: fonts.bodyMedium,
    fontSize: 14,
  },
  notice: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 28,
    textAlign: "center",
  },
  body: {
    fontFamily: fonts.body,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
});
