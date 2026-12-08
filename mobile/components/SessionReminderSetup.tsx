import { useEffect, useRef } from "react";
import { AppState } from "react-native";
import * as Notifications from "expo-notifications";
import { router } from "expo-router";
import { useAuth } from "@/lib/auth-store";
import { api } from "@/lib/api";
import { registerForPushNotifications } from "@/lib/notifications";
import { useReminderStore } from "@/lib/reminder-store";
import { syncSessionReminders } from "@/lib/session-reminders";

function navigateToSessions() {
  router.push("/(tabs)/book");
}

export function SessionReminderSetup() {
  const patient = useAuth((s) => s.patient);
  const enabled = useReminderStore((s) => s.enabled);
  const hydrated = useReminderStore((s) => s.hydrated);
  const restore = useReminderStore((s) => s.restore);
  const syncingRef = useRef(false);

  useEffect(() => {
    restore();
  }, [restore]);

  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const type = response.notification.request.content.data?.type;
      if (type === "session_reminder" || type === "session_booked") {
        navigateToSessions();
      }
    });

    Notifications.getLastNotificationResponseAsync().then((response) => {
      if (!response) return;
      const type = response.notification.request.content.data?.type;
      if (type === "session_reminder" || type === "session_booked") {
        navigateToSessions();
      }
    });

    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!patient || !hydrated) return;

    async function sync() {
      if (syncingRef.current) return;
      syncingRef.current = true;
      try {
        await registerForPushNotifications();
        const { sessions } = await api.sessions();
        await syncSessionReminders(sessions, enabled);
      } catch (e) {
        console.warn("Session reminder sync failed", e);
      } finally {
        syncingRef.current = false;
      }
    }

    sync();

    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") sync();
    });

    return () => sub.remove();
  }, [patient?.id, enabled, hydrated]);

  return null;
}
