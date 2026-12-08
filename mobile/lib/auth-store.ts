import { create } from "zustand";
import { Platform } from "react-native";
import type { Patient } from "./api";
import { api } from "./api";
import {
  deleteSecureItem,
  getSecureItem,
  setSecureItem,
} from "./secure-storage";

const TOKEN_KEY = "acuactiv_token";
const INTRO_KEY = "acuactiv_intro_seen";

export async function getToken() {
  return getSecureItem(TOKEN_KEY);
}

export async function setToken(token: string) {
  await setSecureItem(TOKEN_KEY, token);
}

export async function clearToken() {
  await deleteSecureItem(TOKEN_KEY);
}

export async function hasSeenIntro() {
  return (await getSecureItem(INTRO_KEY)) === "1";
}

export async function markIntroSeen() {
  await setSecureItem(INTRO_KEY, "1");
}

interface AuthState {
  patient: Patient | null;
  loading: boolean;
  setPatient: (p: Patient | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<void>;
  loginWithSocial: (
    provider: "google" | "apple",
    idToken: string,
    name?: { firstName?: string; lastName?: string },
  ) => Promise<void>;
  logout: () => Promise<void>;
  restore: () => Promise<boolean>;
}

export const useAuth = create<AuthState>((set) => ({
  patient: null,
  loading: true,

  setPatient: (patient) => set({ patient }),

  login: async (email, password) => {
    const { token, patient } = await api.login(email, password);
    await setToken(token);
    set({ patient });
  },

  register: async (data) => {
    const { token, patient } = await api.register(data);
    await setToken(token);
    set({ patient });
  },

  loginWithSocial: async (provider, idToken, name) => {
    const { token, patient } = await api.socialAuth(provider, idToken, name);
    await setToken(token);
    set({ patient });
  },

  logout: async () => {
    await clearToken();
    set({ patient: null });
  },

  restore: async () => {
    const finish = () => set({ loading: false });
    const tokenMs = Platform.OS === "web" ? 2000 : 5000;
    const meMs = Platform.OS === "web" ? 4000 : 8000;

    try {
      const token = await Promise.race([
        getToken(),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), tokenMs)),
      ]);
      if (!token) {
        finish();
        return false;
      }
      const { patient } = await Promise.race([
        api.me(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Session check timed out")), meMs),
        ),
      ]);
      set({ patient, loading: false });
      return true;
    } catch {
      await clearToken();
      set({ patient: null, loading: false });
      return false;
    }
  },
}));
