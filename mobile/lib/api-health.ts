import { getApiUrlCandidates, isRemoteApiUrl } from "./config";
import { getActiveApiUrl, resetActiveApiUrl } from "./api-url";

export type ApiHealth = {
  ok: boolean;
  message: string;
  apiUrl: string;
  triedUrls?: string[];
};

/** Public endpoint — no auth required. */
export async function checkApiConnection(force = false): Promise<ApiHealth> {
  if (force) resetActiveApiUrl();

  const triedUrls = getApiUrlCandidates();
  const apiUrl = await getActiveApiUrl(force);
  const connected = await (async () => {
    try {
      const res = await fetch(`${apiUrl}/api/mobile/clinic`, {
        method: "GET",
        headers: { Accept: "application/json" },
      });
      return res.ok;
    } catch {
      return false;
    }
  })();

  if (connected) {
    return { ok: true, apiUrl, message: "Connected", triedUrls };
  }

  return {
    ok: false,
    apiUrl,
    triedUrls,
    message: isRemoteApiUrl(apiUrl)
      ? `Cannot reach ${apiUrl}. Check your internet connection and try again.`
      : "Cannot reach backend. Run `npm run dev:api` from the project root, connect phone to same Wi-Fi, then open http://YOUR_PC_IP:3002/api/mobile/clinic in the phone browser.",
  };
}

export function formatApiError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Could not load data from server";
}
