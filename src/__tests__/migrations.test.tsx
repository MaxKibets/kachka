import { renderRouter, screen } from "expo-router/testing-library";

import { useDatabaseMigrations } from "@/db";
import migrations from "../../drizzle/migrations";

jest.mock("@/db", () => ({ useDatabaseMigrations: jest.fn() }));

const migrationState = jest.mocked(useDatabaseMigrations);

describe("root layout migration gate", () => {
  it("renders nothing while migrations are pending", async () => {
    migrationState.mockReturnValue({ success: false });
    await renderRouter("./src/app");

    expect(screen.queryByTestId("today-screen")).not.toBeOnTheScreen();
    expect(screen.queryByTestId("storage-error-screen")).not.toBeOnTheScreen();
  });

  it("opens the tabs once migrations succeed", async () => {
    migrationState.mockReturnValue({ success: true });
    await renderRouter("./src/app");

    expect(screen.getByTestId("today-screen")).toBeVisible();
  });

  it("shows the storage error instead of the tabs when migrations fail", async () => {
    const error = new Error("migration failed");
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});
    migrationState.mockReturnValue({ success: false, error });
    await renderRouter("./src/app");

    expect(screen.getByTestId("storage-error-screen")).toBeVisible();
    expect(
      screen.getByText(
        "Couldn't load your data. Restart the app to try again.",
      ),
    ).toBeVisible();
    expect(screen.queryByTestId("today-screen")).not.toBeOnTheScreen();
    expect(logError).toHaveBeenCalledWith("Database migrations failed", error);
    logError.mockRestore();
  });
});

it("bundles every journaled migration as SQL text", () => {
  const sql = Object.values(migrations.migrations);

  expect(sql).toHaveLength(migrations.journal.entries.length);
  for (const statement of sql) {
    expect(statement).toMatch(/\S/);
  }
});
