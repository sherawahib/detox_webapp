import { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { Screen } from "@/components/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useTheme } from "@/hooks/useTheme";
import { useReminderStore } from "@/lib/reminder-store";
import { api, type Session } from "@/lib/api";
import {
  getUpcomingSessions,
  syncSessionReminders,
} from "@/lib/session-reminders";
import { formatSessionDate } from "@/lib/wellness";
import { PageTitle } from "@/components/ui/SectionHeader";
import { fonts, radius } from "@/constants/theme";

export default function BookScreen() {
  const { colors } = useTheme();
  const remindersEnabled = useReminderStore((s) => s.enabled);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await api.sessions();
      setSessions(res.sessions);
      if (remindersEnabled) {
        await syncSessionReminders(res.sessions, true);
      }
    } catch {
      /* ignore */
    }
  }, [remindersEnabled]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  useEffect(() => {
    load();
  }, [load]);

  async function bookNextWeek() {
    setLoading(true);
    setMessage("");
    try {
      const date = new Date();
      date.setDate(date.getDate() + 7);
      date.setHours(10, 0, 0, 0);
      await api.bookSession(date.toISOString(), "Detox therapy session — booked via mobile app");
      setMessage(
        remindersEnabled
          ? "Session booked! Reminders are set for 24 hours and 1 hour before."
          : "Session booked! Turn on session reminders in Settings to get alerts.",
      );
      await load();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Booking failed");
    } finally {
      setLoading(false);
    }
  }

  const upcoming = getUpcomingSessions(sessions);

  return (
    <Screen scroll inTabs>
      <PageTitle
        title="Book Therapy"
        subtitle="Schedule detox therapy with your care team."
      />

      <View style={[styles.reminderBanner, { backgroundColor: `${colors.teal}14`, borderColor: colors.borderLight }]}>
        <Ionicons name="notifications" size={22} color={colors.teal} />
        <View style={styles.reminderCopy}>
          <Text style={[styles.reminderTitle, { color: colors.navy }]}>Session reminders</Text>
          <Text style={[styles.reminderBody, { color: colors.skyMuted }]}>
            {remindersEnabled
              ? "Push alerts 24 hours and 1 hour before each booked session."
              : "Enable in Settings → Session reminders to get alerts."}
          </Text>
        </View>
      </View>

      <Card>
        <Text style={[styles.cardTitle, { color: colors.navy }]}>Quick book</Text>
        <Text style={[styles.cardBody, { color: colors.skyMuted }]}>
          Next available slot: 1 week from today at 10:00 AM (US Eastern)
        </Text>
        <Button title="Book This Slot" onPress={bookNextWeek} loading={loading} style={{ marginTop: 16 }} />
        {message ? <Text style={[styles.msg, { color: colors.teal }]}>{message}</Text> : null}
      </Card>

      <Text style={[styles.section, { color: colors.navy }]}>Upcoming sessions</Text>
      {upcoming.length === 0 ? (
        <Text style={[styles.empty, { color: colors.skyMuted }]}>No upcoming sessions.</Text>
      ) : (
        upcoming.map((s) => (
          <Card key={s.id} style={styles.sessionRow}>
            <View style={styles.sessionHeader}>
              <Text style={[styles.sessionDate, { color: colors.navy }]}>
                {formatSessionDate(s.scheduledAt)}
              </Text>
              {remindersEnabled && (
                <View style={[styles.reminderChip, { backgroundColor: `${colors.teal}18` }]}>
                  <Ionicons name="alarm-outline" size={12} color={colors.teal} />
                  <Text style={[styles.reminderChipText, { color: colors.teal }]}>Reminders on</Text>
                </View>
              )}
            </View>
            <Text style={[styles.sessionMeta, { color: colors.skyMuted }]}>
              {s.durationMins} min · {s.status}
            </Text>
          </Card>
        ))
      )}

      {sessions.filter((s) => s.status !== "scheduled" || new Date(s.scheduledAt).getTime() <= Date.now()).length > 0 && (
        <>
          <Text style={[styles.section, { color: colors.navy }]}>Past sessions</Text>
          {sessions
            .filter((s) => s.status !== "scheduled" || new Date(s.scheduledAt).getTime() <= Date.now())
            .map((s) => (
              <Card key={`past-${s.id}`} style={styles.sessionRow}>
                <Text style={[styles.sessionDate, { color: colors.navy }]}>
                  {formatSessionDate(s.scheduledAt)}
                </Text>
                <Text style={[styles.sessionMeta, { color: colors.skyMuted }]}>
                  {s.durationMins} min · {s.status}
                </Text>
              </Card>
            ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fonts.display,
    fontSize: 26,
    marginTop: 16,
  },
  sub: {
    fontFamily: fonts.body,
    fontSize: 14,
    marginVertical: 12,
    lineHeight: 20,
  },
  reminderBanner: {
    flexDirection: "row",
    gap: 12,
    padding: 14,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: 16,
    alignItems: "flex-start",
  },
  reminderCopy: { flex: 1 },
  reminderTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  reminderBody: {
    fontFamily: fonts.body,
    fontSize: 12,
    marginTop: 4,
    lineHeight: 17,
  },
  cardTitle: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
  },
  cardBody: {
    fontFamily: fonts.body,
    fontSize: 14,
    marginTop: 6,
  },
  msg: {
    marginTop: 12,
    fontFamily: fonts.bodyBold,
    fontSize: 14,
  },
  section: {
    fontFamily: fonts.bodyBold,
    fontSize: 16,
    marginTop: 24,
    marginBottom: 12,
  },
  empty: {
    fontFamily: fonts.body,
    fontSize: 14,
  },
  sessionRow: { marginBottom: 10 },
  sessionHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  sessionDate: {
    fontFamily: fonts.bodyBold,
    fontSize: 15,
    flex: 1,
  },
  reminderChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  reminderChipText: {
    fontFamily: fonts.bodyBold,
    fontSize: 10,
  },
  sessionMeta: {
    fontFamily: fonts.body,
    fontSize: 13,
    marginTop: 4,
    textTransform: "capitalize",
  },
});
