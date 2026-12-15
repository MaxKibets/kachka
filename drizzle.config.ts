import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "sqlite",
  // Emits drizzle/migrations.js, the bundle the app applies on start.
  driver: "expo",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
});
