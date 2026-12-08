/** Health Challenge Test Miami clinic — US Eastern Time (EST/EDT). */
export const CLINIC_TIMEZONE = "America/New_York";

const CLINIC_LOCALE = "en-US";

export function getClinicHour(now = new Date()): number {
  const hourPart = new Intl.DateTimeFormat(CLINIC_LOCALE, {
    timeZone: CLINIC_TIMEZONE,
    hour: "numeric",
    hour12: false,
  })
    .formatToParts(now)
    .find((p) => p.type === "hour")?.value;

  const parsed = hourPart ? parseInt(hourPart, 10) : now.getHours();
  return parsed === 24 ? 0 : parsed;
}

/** Greeting based on current Miami / Eastern time. */
export function getTimeGreeting(now = new Date()): string {
  const h = getClinicHour(now);
  if (h >= 5 && h < 12) return "Good morning";
  if (h >= 12 && h < 17) return "Good afternoon";
  if (h >= 17 && h < 21) return "Good evening";
  return "Good night";
}

function clinicDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: CLINIC_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function formatRelativeDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const todayKey = clinicDateKey(now);
  const targetKey = clinicDateKey(d);

  if (targetKey === todayKey) return "Today";

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (targetKey === clinicDateKey(yesterday)) return "Yesterday";

  const diffDays = Math.floor(
    (Date.parse(todayKey) - Date.parse(targetKey)) / 86400000,
  );
  if (diffDays > 0 && diffDays < 7) return `${diffDays} days ago`;

  return d.toLocaleDateString(CLINIC_LOCALE, {
    timeZone: CLINIC_TIMEZONE,
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString(CLINIC_LOCALE, {
    timeZone: CLINIC_TIMEZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Session list — long form, always Eastern. */
export function formatSessionDate(iso: string): string {
  return new Date(iso).toLocaleString(CLINIC_LOCALE, {
    timeZone: CLINIC_TIMEZONE,
    weekday: "long",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Session list — compact form for dashboard / reminders. */
export function formatSessionDateShort(iso: string): string {
  return new Date(iso).toLocaleString(CLINIC_LOCALE, {
    timeZone: CLINIC_TIMEZONE,
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Time only in Eastern — e.g. reminder body text. */
export function formatSessionClock(iso: string): string {
  return new Date(iso).toLocaleString(CLINIC_LOCALE, {
    timeZone: CLINIC_TIMEZONE,
    hour: "numeric",
    minute: "2-digit",
  });
}

export function getToxicLevelColor(percent: number): string {
  if (percent < 15) return "#22c55e";
  if (percent < 30) return "#84cc16";
  if (percent < 50) return "#eab308";
  if (percent < 70) return "#f97316";
  return "#ef4444";
}

export function getToxicLevelShort(percent: number): string {
  if (percent < 15) return "Low";
  if (percent < 30) return "Mild";
  if (percent < 50) return "Moderate";
  if (percent < 70) return "Elevated";
  return "High";
}

export type ToxicUrgency = "none" | "notice" | "warning" | "critical";

/** How urgently the UI should nudge the user toward detox sessions. */
export function getToxicUrgency(percent: number): ToxicUrgency {
  if (percent < 30) return "none";
  if (percent < 50) return "notice";
  if (percent < 70) return "warning";
  return "critical";
}

export function isToxicUrgent(percent: number): boolean {
  return getToxicUrgency(percent) !== "none";
}

export function getToxicUrgencyMessage(percent: number): string {
  const level = getToxicUrgency(percent);
  if (level === "critical" || level === "warning") {
    return "A detox session can help support your body's natural cleansing process.";
  }
  if (level === "notice") {
    return "Staying consistent with detox therapy supports long-term wellness.";
  }
  return "";
}
