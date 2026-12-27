import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.beforeEach(async ({ page }) => {
  await page.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
});
test("V3 destination alias, accessible suggestions and optional preferences use canonical search", async ({
  page,
}) => {
  await page.goto("/");
  const input = page.getByRole("combobox", {
    name: "Destination or attraction",
  });
  await input.fill("Pokhra");
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(input).toHaveValue("pokhara");
  await page
    .getByLabel("Starting hub", { exact: true })
    .selectOption("Pokhara");
  await page.getByLabel("Travelers", { exact: true }).fill("4");
  await page.getByText("Dates, budget & interests", { exact: false }).click();
  await page.getByLabel("Maximum group budget (NPR)").fill("15000");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(
    /\/packages\?destination=pokhara&departure=pokhara/,
  );
  await expect(page).toHaveURL(/maxBudget=15000.00/);
  await expect(page.getByLabel("Number of travelers")).toHaveValue("4");
  await page.goto("/");
  await input.focus();
  await expect(page.getByText("Recent searches on this device")).toBeVisible();
  await page.getByRole("button", { name: "Clear recent searches" }).click();
  await expect(page.getByText("Recent searches on this device")).toHaveCount(0);
});
test("V3 strict destination validation is retained and unknown lookup is honest", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("combobox", { name: "Destination or attraction" })
    .fill("Kathmandu & Bandipur");
  await expect(
    page.getByText("Package and agency name lookup will be available", {
      exact: false,
    }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page.locator("#home-destination-error")).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
});

test("V3 open autocomplete retains valid option semantics and keyboard selection", async ({
  page,
}) => {
  await page.goto("/");
  const input = page.getByRole("combobox", {
    name: "Destination or attraction",
    exact: true,
  });
  await input.fill("pok");
  await expect(
    page.getByRole("listbox", { name: "Destination suggestions" }),
  ).toBeVisible();
  expect(
    (await new AxeBuilder({ page }).include("[data-home-search]").analyze())
      .violations,
  ).toEqual([]);
  await input.press("ArrowDown");
  await input.press("Enter");
  await expect(input).toHaveValue("pokhara");
  await expect(page.getByRole("listbox")).toHaveCount(0);
});
