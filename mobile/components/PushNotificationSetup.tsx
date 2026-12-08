import { useEffect } from "react";
import { useAuth } from "@/lib/auth-store";
import { registerForPushNotifications } from "@/lib/notifications";

export function PushNotificationSetup() {
  const patient = useAuth((s) => s.patient);

  useEffect(() => {
    if (patient) {
      registerForPushNotifications().catch(console.warn);
    }
  }, [patient?.id]);

  return null;
}
