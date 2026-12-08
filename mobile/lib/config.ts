import Constants, { ExecutionEnvironment } from "expo-constants";
import { Platform } from "react-native";
import { isExpoGo } from "./runtime";

/** Production API — used by release APK builds (no LAN probing). */
/** Isolated mobile backend + Neon DB (separate from the web app). */
export const PRODUCTION_API_URL = "https://detox-mobile-api.vercel.app";

/** Fallback LAN IP — updated automatically by scripts/dev-stack.ps1 and run-local.ps1 */
export const DEV_LAN_API = "http://192.168.1.10:3002";

/** Installed APK/IPA (not Expo Go). */
export function isStandaloneApp(): boolean {
  const env = Constants.executionEnvironment;
  return (
    env === ExecutionEnvironment.Standalone || env === ExecutionEnvironment.Bare
  );
}

/** True when the app must use the public Vercel API (clients on any network). */
export function shouldUseProductionApi(): boolean {
  if (isStandaloneApp()) return true;
  if (!__DEV__) return true;
  // Expo Go on iPhone/Android: iOS blocks LAN HTTP — always use live HTTPS server.
  if (isExpoGo()) return true;

  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (
    fromEnv?.includes("detox-mobile-api.vercel.app") ||
    fromEnv?.includes("detoxchallange.vercel.app")
  ) {
    return true;
  }

  return false;
}

export function isRemoteApiUrl(url: string): boolean {
  return /^https?:\/\//i.test(url) && !url.includes("localhost") && !url.includes("127.0.0.1") && !/^https?:\/\/192\.168\./i.test(url) && !/^https?:\/\/10\./i.test(url);
}

function stripTrailingSlash(url: string) {
  return url.replace(/\/$/, "");
}

function resolvePrimaryApiUrl(): string {
  if (shouldUseProductionApi()) {
    return PRODUCTION_API_URL;
  }

  let fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();

  // Physical phone / Expo Go: localhost in .env does not reach your PC.
  if (Platform.OS !== "web" && fromEnv?.includes("localhost")) {
    fromEnv = undefined;
  }

  if (fromEnv) return stripTrailingSlash(fromEnv);

  const fromExtra = Constants.expoConfig?.extra?.apiUrl as string | undefined;
  if (
    fromExtra &&
    (!__DEV__ ||
      (!fromExtra.includes("detoxchallange.vercel.app") &&
        !fromExtra.includes("detox-mobile-api.vercel.app")))
  ) {
    if (Platform.OS === "web" || !fromExtra.includes("localhost")) {
      return stripTrailingSlash(fromExtra);
    }
  }

  if (Platform.OS === "web" && typeof window !== "undefined") {
    const { hostname } = window.location;
    if (
      hostname === "localhost" ||
      hostname === "127.0.0.1" ||
      hostname.endsWith(".exp.direct")
    ) {
      return "http://localhost:3002";
    }
  }

  const hostUri = Constants.expoConfig?.hostUri;
  // Metro host ≠ API server; skip on phones (iOS blocks http:// LAN anyway).
  if (hostUri && Platform.OS === "web") {
    const host = hostUri.split(":")[0];
    if (host && host !== "localhost" && !host.includes(".exp.direct")) {
      return `http://${host}:3002`;
    }
  }

  return Platform.OS === "web" ? "http://localhost:3002" : DEV_LAN_API;
}

/** Ordered list of API base URLs to try (connection probe). */
export function getApiUrlCandidates(): string[] {
  const seen = new Set<string>();
  const list: string[] = [];
  const add = (url: string | undefined) => {
    if (!url) return;
    const normalized = stripTrailingSlash(url);
    if (seen.has(normalized)) return;
    seen.add(normalized);
    list.push(normalized);
  };

  const primary = resolvePrimaryApiUrl();
  add(primary);

  // Release APK / production API: never fall back to LAN IPs.
  if (shouldUseProductionApi() || isRemoteApiUrl(primary)) {
    return list;
  }

  if (Platform.OS === "web") {
    add("http://localhost:3002");
    add("http://127.0.0.1:3002");
    add(DEV_LAN_API);
  } else {
    add(DEV_LAN_API);
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
      const host = hostUri.split(":")[0];
      if (host && host !== "localhost") {
        add(`http://${host}:3002`);
      }
    }
  }

  return list;
}

export const API_URL = resolvePrimaryApiUrl();
