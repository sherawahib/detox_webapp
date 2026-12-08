import { env } from "@/lib/env";

export interface PushMessage {
  title: string;
  body: string;
  data?: Record<string, string>;
}

export async function sendExpoPush(
  tokens: string[],
  message: PushMessage,
): Promise<{ sent: number; failed: number }> {
  const unique = [...new Set(tokens.filter(Boolean))];
  if (unique.length === 0) return { sent: 0, failed: 0 };

  const messages = unique.map((to) => ({
    to,
    sound: "default" as const,
    title: message.title,
    body: message.body,
    data: message.data ?? {},
  }));

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  const accessToken = env("EXPO_ACCESS_TOKEN");
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let sent = 0;
  let failed = 0;

  // Expo accepts batches of up to 100
  for (let i = 0; i < messages.length; i += 100) {
    const batch = messages.slice(i, i + 100);
    try {
      const res = await fetch("https://exp.host/--/api/v2/push/send", {
        method: "POST",
        headers,
        body: JSON.stringify(batch),
      });

      if (!res.ok) {
        failed += batch.length;
        continue;
      }

      const json = (await res.json()) as {
        data?: Array<{ status: string }>;
      };

      for (const item of json.data ?? []) {
        if (item.status === "ok") sent++;
        else failed++;
      }
    } catch (error) {
      console.error("[push:error]", error);
      failed += batch.length;
    }
  }

  return { sent, failed };
}
