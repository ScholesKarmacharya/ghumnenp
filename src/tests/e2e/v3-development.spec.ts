import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const found: string[] = [];
  errors.set(page, found);
  page.on("pageerror", (e) => found.push(e.message));
  await page.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
});
test.afterEach(({ page }) => {
  expect(errors.get(page)).toEqual([]);
});
const detail = "/ui-preview/marketplace/demo-agency-0/demo-mustang-1";
const compare =
  "/ui-preview/marketplace/compare?travelers=4&compare=demo-package-1,demo-package-2,demo-package-3";
test("V3 dev populated marketplace preserves unsaved filters and comparison through details", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 1000 });
  await page.goto(
    "/ui-preview/marketplace?travelers=4&compare=demo-package-1,demo-package-2",
  );
  await expect(page.getByRole("note")).toContainText(
    "Development demonstration only",
  );
  await page.getByRole("button", { name: /Filters and dates/ }).click();
  const form = page.getByRole("form", { name: "Refine package search" });
  await form.locator('input[name="maxBudget"]').fill("99999");
  await form.locator('input[name="interests"][value="wildlife"]').check();
  await page
    .locator("[data-package-card]")
    .first()
    .getByRole("link", { name: "Demonstration Mustang journey 1", exact: true })
    .click();
  await expect(page).toHaveURL(/demo-agency-0\/demo-mustang-1/);
  await page
    .getByRole("link", { name: "← Back to your search", exact: true })
    .click();
  await expect(form).toBeVisible();
  await expect(form.locator('input[name="maxBudget"]')).toHaveValue("99999");
  await expect(
    form.locator('input[name="interests"][value="wildlife"]'),
  ).toBeChecked();
  expect(new URL(page.url()).searchParams.get("compare")).toBe(
    "demo-package-1,demo-package-2",
  );
  expect(new URL(page.url()).searchParams.has("maxBudget")).toBe(false);
  await page.goBack();
  await expect(page).toHaveURL(/demo-agency-0\/demo-mustang-1/);
  await page.goForward();
  await expect(form.locator('input[name="maxBudget"]')).toHaveValue("99999");
});
test("V3 dev comparison highlights facts without hiding missing rows or exceeding four selections", async ({
  page,
}) => {
  await page.goto(compare);
  const table = page.getByRole("table", {
    name: "Package comparison",
    exact: true,
  });
  const count = await table.locator("tbody tr").count();
  await page.getByRole("checkbox", { name: "Highlight differences" }).check();
  expect(
    await table
      .locator("tbody tr")
      .evaluateAll((rows) =>
        rows.some((r) => r.classList.contains("bg-sand/30")),
      ),
  ).toBe(true);
  await expect(table.locator("tbody tr")).toHaveCount(count);
  await expect(table).toContainText("Not separately specified");
  await page
    .getByRole("button", {
      name: "Remove Demonstration Mustang journey 1 from comparison",
      exact: true,
    })
    .first()
    .click();
  await expect(page).not.toHaveURL(/compare=demo-package-1/);
  await page.goto(
    `${detail}?travelers=4&compare=demo-package-2,demo-package-3,demo-package-4,demo-package-5`,
  );
  await expect(
    page.getByRole("button", {
      name: "Add to Compare: Demonstration Mustang journey 1",
      exact: true,
    }),
  ).toBeDisabled();
  await expect(
    page.getByText("All four comparison slots are filled.", { exact: false }),
  ).toBeVisible();
});
test("V3 dev detail, gallery, agency and inquiry journey uses honest fixture boundaries", async ({
  page,
}) => {
  await page.goto(`${detail}?travelers=4&scenario=detail-gallery`);
  await page.getByRole("button", { name: /Show photo 2 of/ }).click();
  await expect(page.getByText(/Photo 2 of/)).toBeVisible();
  await page
    .getByRole("link", { name: "Demonstration agency 1", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/ui-preview\/agencies\/demo-agency-0$/);
  await expect(
    page.getByText("Development design demonstration.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByText("No public contact details are available."),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Prepare inquiry draft", exact: true })
    .click();
  const form = page.getByRole("form", {
    name: "Ask Demonstration agency 1",
    exact: true,
  });
  await form.getByLabel("Your name").fill("Local test traveler");
  await form.getByRole("button", { name: "Review inquiry draft" }).click();
  await expect(form.locator("pre")).toContainText("nothing has been sent");
});
for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920])
  test(`V3 dev detail comparison and agency reflow ${width}`, async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 1000 });
    for (const path of [
      `${detail}?travelers=4&scenario=detail-missing`,
      compare,
      "/ui-preview/agencies/demo-agency-0",
    ]) {
      await page.goto(path);
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await expect(page.locator("[data-native-menu-trigger]")).toBeEnabled();
      for (const size of ["100%", "200%"]) {
        await page.evaluate((s) => {
          document.documentElement.style.fontSize = s;
        }, size);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${path} ${size}`,
        ).toBe(true);
      }
    }
  });
test("V3 dev representative package and agency screenshots and accessibility", async ({
  page,
}, info) => {
  test.setTimeout(180000);
  for (const [name, path, width] of [
    [
      "populated-results-desktop",
      "/ui-preview/marketplace?travelers=4&sort=price-desc",
      1440,
    ],
    [
      "package-detail-desktop",
      `${detail}?travelers=4&scenario=detail-gallery`,
      1440,
    ],
    [
      "package-detail-mobile",
      `${detail}?travelers=4&scenario=detail-missing`,
      375,
    ],
    [
      "package-gallery-mobile",
      `${detail}?travelers=4&scenario=detail-gallery`,
      375,
    ],
    ["package-comparison-desktop", compare, 1440],
    ["package-comparison-mobile", compare, 375],
    ["agency-profile-desktop", "/ui-preview/agencies/demo-agency-0", 1440],
    ["agency-profile-mobile", "/ui-preview/agencies/demo-agency-0", 375],
  ] as const) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    for (const image of await page.locator("img:visible").all()) {
      await image.scrollIntoViewIfNeeded();
      await image
        .evaluate((node: HTMLImageElement) => node.decode())
        .catch(() => undefined);
    }
    await page.evaluate(() => {
      document
        .querySelectorAll<HTMLElement>('[role="region"]')
        .forEach((node) => {
          node.scrollLeft = 0;
        });
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    await page.screenshot({
      path: info.outputPath(`${name}.png`),
      fullPage: true,
      animations: "disabled",
    });
    if (width === 375)
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
});
