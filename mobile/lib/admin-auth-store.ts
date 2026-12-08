import { create } from "zustand";

type AdminCredentials = {
  username: string;
  password: string;
};

type AdminAuthState = {
  pendingCredentials: AdminCredentials | null;
  loginError: string | null;
  setPendingCredentials: (credentials: AdminCredentials) => void;
  clearPendingCredentials: () => void;
  setLoginError: (message: string | null) => void;
};

/**
 * Credentials are kept in memory only long enough for the portal WebView to
 * establish its secure, httpOnly server session.
 */
export const useAdminAuth = create<AdminAuthState>((set) => ({
  pendingCredentials: null,
  loginError: null,
  setPendingCredentials: (pendingCredentials) =>
    set({ pendingCredentials, loginError: null }),
  clearPendingCredentials: () => set({ pendingCredentials: null }),
  setLoginError: (loginError) => set({ loginError }),
}));
