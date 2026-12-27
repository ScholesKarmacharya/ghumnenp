import { test, expect } from "@playwright/test";
test("V42 simulated future scenario has separate storage and explicit fixture labels", async ({
  page,
}) => {
  await page.goto("/ui-preview/v42");
  await expect(
    page.getByRole("heading", { name: "Five questions. A little more Nepal." }),
  ).toBeVisible();
  await expect(
    page.getByText(/Development scenario · simulated January 2027/),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Play today’s challenge", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Begin daily challenge", exact: true })
    .click();
  await expect(page.locator("#question-heading")).toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("ghumne.challenge.v42")),
  ).toBeNull();
  expect(
    await page.evaluate(() =>
      localStorage.getItem("ghumne.challenge.v42.preview"),
    ),
  ).not.toBeNull();
  await page.goto("/ui-preview/v42?view=leaderboard");
  await expect(
    page.getByText("Development fixture · no genuine users", { exact: true }),
  ).toBeVisible();
  await page.goto("/challenge/leaderboard");
  await expect(
    page.getByText("Development fixture · no genuine users", { exact: true }),
  ).toHaveCount(0);
});
