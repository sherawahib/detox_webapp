import { useCallback, useState } from "react";
import { Redirect, Stack, router, type Href } from "expo-router";
import { AdminPortalView } from "@/components/admin/AdminPortalView";
import { useStackScreenOptions } from "@/hooks/useStackScreenOptions";
import { useAdminAuth } from "@/lib/admin-auth-store";

export default function AdminPortalScreen() {
  const stackOptions = useStackScreenOptions("Admin Portal");
  const credentials = useAdminAuth((state) => state.pendingCredentials);
  const clearCredentials = useAdminAuth(
    (state) => state.clearPendingCredentials,
  );
  const setLoginError = useAdminAuth((state) => state.setLoginError);
  const [authenticated, setAuthenticated] = useState(false);

  const handleAuthenticated = useCallback(() => {
    setAuthenticated(true);
    clearCredentials();
    setLoginError(null);
  }, [clearCredentials, setLoginError]);

  const handleLoginError = useCallback(
    (message: string) => {
      clearCredentials();
      setLoginError(message);
      router.replace("/admin-login" as Href);
    },
    [clearCredentials, setLoginError],
  );

  if (!credentials && !authenticated) {
    return <Redirect href={"/admin-login" as Href} />;
  }

  return (
    <>
      <Stack.Screen
        options={{
          ...stackOptions,
          headerShown: true,
          headerBackTitle: "Exit",
          title: "Admin Portal",
        }}
      />
      <AdminPortalView
        credentials={credentials}
        onAuthenticated={handleAuthenticated}
        onLoginError={handleLoginError}
      />
    </>
  );
}
