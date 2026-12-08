import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { Session } from "./api";
import { formatSessionClock, formatSessionDateShort } from "./wellness";

const PREFIX = "Health Challenge Test-session-";

const REMINDER_OFFSETS = [
  {
    suffix: "24h",
    minutesBefore: 24 * 60,
    title: "Session tomorrow — Health Challenge Test",
    bodyPrefix: "Detox therapy tomorrow at",
  },
  {
    suffix: "1h",
    minutesBefore: 60,
    title: "Session in 1 hour",
    bodyPrefix: "Detox therapy starts at",
  },
] as const;

function formatSessionTime(iso: string): string {
  return formatSessionDateShort(iso);
}

function formatSessionClockTime(iso: string): string {
  return formatSessionClock(iso);
}

function reminderId(sessionId: string, suffix: string) {
  return `${PREFIX}${sessionId}-${suffix}`;
}

async function ensureReminderChannel() {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("session-reminders", {
      name: "Session reminders",
      description: "Alerts before your booked detox therapy sessions",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#0d9488",
      sound: "default",
    });
  }
}

async function cancelSessionReminders() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

export async function syncSessionReminders(
  sessions: Session[],
  enabled: boolean,
): Promise<number> {
  if (!Device.isDevice) return 0;

  await ensureReminderChannel();
  await cancelSessionReminders();

  if (!enabled) return 0;

  const { status } = await Notifications.getPermissionsAsync();
  if (status !== "granted") return 0;

  const now = Date.now();
  let scheduled = 0;

  for (const session of sessions) {
    if (session.status !== "scheduled") continue;

    const sessionTime = new Date(session.scheduledAt).getTime();
    if (sessionTime <= now) continue;

    const clock = formatSessionClockTime(session.scheduledAt);
    const fullWhen = formatSessionTime(session.scheduledAt);

    for (const rule of REMINDER_OFFSETS) {
      const triggerAt = sessionTime - rule.minutesBefore * 60 * 1000;
      if (triggerAt <= now) continue;

      await Notifications.scheduleNotificationAsync({
        identifier: reminderId(session.id, rule.suffix),
        content: {
          title: rule.title,
          body: `${rule.bodyPrefix} ${clock}. ${fullWhen}. Tap to view details.`,
          data: {
            type: "session_reminder",
            sessionId: session.id,
            offset: rule.suffix,
          },
          sound: true,
          ...(Platform.OS === "android" && { channelId: "session-reminders" }),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: new Date(triggerAt),
        },
      });
      scheduled++;
    }
  }

  return scheduled;
}

export async function cancelAllSessionReminders() {
  await cancelSessionReminders();
}

export function getUpcomingSessions(sessions: Session[]): Session[] {
  const now = Date.now();
  return sessions
    .filter(
      (s) => s.status === "scheduled" && new Date(s.scheduledAt).getTime() > now,
    )
    .sort(
      (a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
    );
}
