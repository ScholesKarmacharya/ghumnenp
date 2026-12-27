import { test, expect } from "@playwright/test";
test("V42 Production rejects preview/scoring-fixture flags and exposes no synthetic rankings", async ({
  page,
}) => {
  for (const path of [
    "/ui-preview/v42",
    "/ui-preview/v42?view=leaderboard",
    "/ui-preview/v42?development=1&practice=1",
  ]) {
    expect((await page.goto(path))?.status()).toBe(404);
    await expect(page.getByRole("main")).not.toContainText(
      "Development fixture",
    );
  }
  await page.clock.setFixedTime(new Date("2027-01-01T06:00:00Z"));
  await page.goto("/challenge/leaderboard?demo=1");
  await expect(
    page.getByText("Your position: unavailable", { exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText("Development fixture");
  await expect(page.getByRole("main")).not.toContainText("285 GP");
});
