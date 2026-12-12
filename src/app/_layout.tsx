import "@/i18n";

import { Stack } from "expo-router";
import { useEffect } from "react";

import { StorageErrorScreen } from "@/components/storage-error-screen";
import { useDatabaseMigrations } from "@/db";

export default function RootLayout() {
  const { success, error } = useDatabaseMigrations();

  useEffect(() => {
    if (error) {
      console.error("Database migrations failed", error);
    }
  }, [error]);

  if (error) {
    return <StorageErrorScreen />;
  }
  if (!success) {
    // Migrations still running: render nothing rather than a screen without its data.
    return null;
  }
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
    </Stack>
  );
}
