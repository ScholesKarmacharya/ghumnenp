import { test, expect } from "@playwright/test";
import { createPassport } from "./helpers/v41";
test("V4.1 Production excludes all trip/reward scenario controls and fake participants", async ({
  page,
}) => {
  for (const route of [
    "/ui-preview/passport-trip",
    "/ui-preview/passport-trip?development=1",
    "/ui-preview/v41",
    "/ui-preview/v41?demo=1",
  ]) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("main")).not.toContainText(
      "Development validation scenario",
    );
    await expect(page.getByRole("main")).not.toContainText(
      "Daily scenario 3/3",
    );
  }
  await page.goto("/challenge/leaderboard?demo=1");
  await expect(
    page.getByRole("heading", {
      name: "Rankings are not connected yet.",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole("main")).not.toContainText("Rank 01");
  await createPassport(page);
  await page.goto("/passport/collect");
  await expect(
    page.getByRole("heading", {
      name: "Agency collection is not connected yet.",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByLabel("Demonstration collection code", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", {
      name: "Collect demonstration stamp",
      exact: true,
    }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("link", {
      name: "Open controlled trip-completion demonstration",
      exact: true,
    }),
  ).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: /scan|location/i }),
  ).toHaveCount(0);
});
