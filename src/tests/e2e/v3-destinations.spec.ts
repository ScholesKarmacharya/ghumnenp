import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.beforeEach(async ({ page }) => {
  await page.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
});
test("V3 journey A: discover Mustang, read sourced guide and open package discovery", async ({
  page,
}) => {
  await page.goto("/destinations");
  await expect(
    page.getByRole("heading", { name: "12 destination guides" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Explore Mustang", exact: true })
    .click();
  await expect(page).toHaveURL(/\/destinations\/mustang$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mustang");
  await expect(
    page.getByRole("heading", { name: "A starting point for your itinerary" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Nepal Tourism Board — Mustang" }),
  ).toHaveAttribute("href", /^https:\/\/ntb.gov.np/);
  await page
    .getByRole("link", { name: "Explore packages", exact: true })
    .click();
  await expect(page).toHaveURL(/\/packages\?destination=mustang/);
  await expect(
    page
      .getByText("Live agency packages are not available yet.", {
        exact: false,
      })
      .first(),
  ).toBeVisible();
});
test("V3 destination filters, empty recovery and seasonal collections are real editorial controls", async ({
  page,
}) => {
  await page.goto("/destinations");
  await page
    .getByRole("combobox", { name: "Region", exact: true })
    .selectOption("Karnali");
  await page.getByRole("button", { name: "Explore", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "1 destination guide", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Rara Lake", exact: true }),
  ).toBeVisible();
  await page.getByRole("searchbox").fill("not-a-place");
  await page.getByRole("button", { name: "Explore", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "A different direction?" }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Explore all destinations", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Winter journeys", exact: false })
    .click();
  await expect(page).toHaveURL(/season=Winter/);
  await expect(
    page.getByRole("heading", { name: "Everest & Khumbu", exact: true }),
  ).toHaveCount(0);
});
for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920])
  test(`V3 destination guide is readable and overflow-free at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/destinations/mustang");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    if (width === 375) {
      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations).toEqual([]);
      await page.addStyleTag({ content: "html{font-size:200% !important}" });
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  });
