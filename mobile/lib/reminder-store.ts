import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { cancelAllSessionReminders } from "@/lib/session-reminders";

const REMINDERS_KEY = "Health Challenge Test_session_reminders";

interface ReminderState {
  enabled: boolean;
  hydrated: boolean;
  setEnabled: (value: boolean) => Promise<void>;
  restore: () => Promise<void>;
}

async function persistEnabled(value: boolean) {
  await AsyncStorage.setItem(REMINDERS_KEY, value ? "1" : "0");
}

export const useReminderStore = create<ReminderState>((set) => ({
  enabled: true,
  hydrated: false,

  setEnabled: async (value) => {
    await persistEnabled(value);
    set({ enabled: value });
    if (!value) {
      await cancelAllSessionReminders();
    }
  },

  restore: async () => {
    try {
      const stored = await AsyncStorage.getItem(REMINDERS_KEY);
      set({
        enabled: stored !== "0",
        hydrated: true,
      });
    } catch {
      set({ hydrated: true });
    }
  },
}));
