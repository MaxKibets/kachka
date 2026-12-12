import { drizzle } from "drizzle-orm/expo-sqlite";
import { useMigrations } from "drizzle-orm/expo-sqlite/migrator";
import { openDatabaseSync } from "expo-sqlite";

import migrations from "../../drizzle/migrations";
import * as schema from "./schema";

// Change listeners feed drizzle's live queries (useLiveQuery).
const sqlite = openDatabaseSync("kachka.db", { enableChangeListener: true });

export const db = drizzle(sqlite, { schema });

/** Applies the bundled migrations; the root layout gates the app on the result. */
export function useDatabaseMigrations() {
  return useMigrations(db, migrations);
}
