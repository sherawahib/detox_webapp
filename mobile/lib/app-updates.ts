import Constants from "expo-constants";
import * as Updates from "expo-updates";

export type AppUpdateResult =
  | { status: "unavailable"; message: string }
  | { status: "no-update"; message: string }
  | { status: "updated"; message: string }
  | { status: "error"; message: string };

export function getAppVersionLabel(): string {
  const version = Constants.expoConfig?.version ?? "1.0.0";
  const channel = Updates.channel;
  if (channel) return `v${version} (${channel})`;
  return `v${version}`;
}

export function canCheckForUpdates(): boolean {
  return !__DEV__ && Updates.isEnabled;
}

/** Pull latest JS bundle from EAS Update (no new APK needed for UI/logic changes). */
export async function checkForAppUpdate(): Promise<AppUpdateResult> {
  if (__DEV__) {
    return {
      status: "unavailable",
      message:
        "Live reload works in Expo dev mode. Use an installed preview APK for over-the-air updates.",
    };
  }

  if (!Updates.isEnabled) {
    return {
      status: "unavailable",
      message:
        "This install does not support over-the-air updates yet. Rebuild the preview APK once, then use Check for updates.",
    };
  }

  try {
    const check = await Updates.checkForUpdateAsync();
    if (!check.isAvailable) {
      return { status: "no-update", message: "You already have the latest app update." };
    }

    await Updates.fetchUpdateAsync();
    await Updates.reloadAsync();
    return { status: "updated", message: "Update installed. Restarting…" };
  } catch (e) {
    return {
      status: "error",
      message: e instanceof Error ? e.message : "Could not check for updates.",
    };
  }
}
