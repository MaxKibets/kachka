import {
  fireEvent,
  renderRouter,
  screen,
  within,
} from "expo-router/testing-library";

jest.mock("@/db", () => ({
  useDatabaseMigrations: () => ({ success: true }),
}));

it("opens on Today and reaches History and Profile by tab", async () => {
  await renderRouter("./src/app");

  expect(screen.getByTestId("today-screen")).toBeVisible();
  expect(
    within(screen.getByTestId("tab-today")).getByText("Today"),
  ).toBeOnTheScreen();

  await fireEvent.press(screen.getByTestId("tab-history"));
  expect(screen.getByTestId("history-screen")).toBeVisible();

  await fireEvent.press(screen.getByTestId("tab-profile"));
  expect(screen.getByTestId("profile-screen")).toBeVisible();
});
