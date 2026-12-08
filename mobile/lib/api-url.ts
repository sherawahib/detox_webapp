import {
  getApiUrlCandidates,
  isRemoteApiUrl,
  PRODUCTION_API_URL,
  shouldUseProductionApi,
} from "./config";

let activeUrl: string | null = null;

const LOCAL_PROBE_TIMEOUT_MS = 4000;
const REMOTE_PROBE_TIMEOUT_MS = 25000;

async function probe(url: string): Promise<boolean> {
  const timeoutMs = isRemoteApiUrl(url) ? REMOTE_PROBE_TIMEOUT_MS : LOCAL_PROBE_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${url}/api/mobile/clinic`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

function unreachableMessage(primary: string): string {
  if (isRemoteApiUrl(primary)) {
    return (
      "Cannot reach the server. Check your internet connection and try again. " +
      "If using Expo Go, shake the device → Reload, then retry."
    );
  }

  return (
    `Cannot reach API at ${primary}. Start the backend: npm run dev:api (project root). ` +
    `Phone must be on the same Wi‑Fi. Test in your phone browser: ${primary}/api/mobile/clinic`
  );
}

/** Find the first reachable backend URL from configured candidates. */
export async function getActiveApiUrl(force = false): Promise<string> {
  if (!force && activeUrl && (shouldUseProductionApi() || isRemoteApiUrl(activeUrl))) {
    return activeUrl;
  }

  if (shouldUseProductionApi()) {
    activeUrl = PRODUCTION_API_URL;
    return PRODUCTION_API_URL;
  }

  const candidates = getApiUrlCandidates();
  const primary = candidates[0] ?? PRODUCTION_API_URL;

  for (const url of candidates) {
    if (await probe(url)) {
      activeUrl = url;
      return url;
    }
  }

  throw new Error(unreachableMessage(primary));
}

export function resetActiveApiUrl() {
  activeUrl = null;
}
