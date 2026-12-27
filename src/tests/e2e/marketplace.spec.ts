import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
const base = "/ui-preview/marketplace";
test("isolated multi-agency results paginate without capping agencies", async ({
  page,
}) => {
  await page.goto(`${base}?destination=mustang&travelers=4`);
  await expect(page.getByRole("note")).toContainText(
    "Development demonstration only",
  );
  await expect(
    page.getByRole("heading", { name: "15 matching packages" }),
  ).toBeVisible();
  const organic = page.getByLabel("Organic package results", { exact: true });
  await expect(organic.locator("[data-package-card]")).toHaveCount(6);
  await expect(
    page.getByRole("region", { name: "Sponsored packages" }),
  ).toContainText("Sponsored");
  const first = await organic.getByRole("heading").allTextContents();
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(organic.locator("[data-package-card]")).toHaveCount(6);
  const second = await organic.getByRole("heading").allTextContents();
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL(/page=3/);
  await expect(organic.locator("[data-package-card]")).toHaveCount(3);
  const third = await organic.getByRole("heading").allTextContents();
  expect(new Set([...first, ...second, ...third]).size).toBe(15);
});
test("filter URL state survives client navigation, back and forward", async ({
  page,
}) => {
  let documents = 0;
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame())
      documents++;
  });
  await page.goto(`${base}?destination=mustang&travelers=4`);
  await page.getByLabel("Departure city", { exact: true }).fill("kathmandu");
  await page.getByLabel("Minimum budget", { exact: true }).fill("40000");
  await page.getByLabel("Maximum budget", { exact: true }).fill("41000");
  await page.getByLabel("Minimum days", { exact: true }).fill("5");
  await page.getByLabel("Maximum days", { exact: true }).fill("5");
  await page.getByRole("button", { name: "Apply filters" }).click();
  await expect(
    page.getByRole("heading", { name: "1 matching package", exact: true }),
  ).toBeVisible();
  expect(documents).toBe(1);
  await expect(page).toHaveURL(/minBudget=40000/);
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "15 matching packages" }),
  ).toBeVisible();
  await page.goForward();
  await expect(
    page.getByRole("heading", { name: "1 matching package", exact: true }),
  ).toBeVisible();
  await expect(page.getByLabel("Departure city", { exact: true })).toHaveValue(
    "kathmandu",
  );
});
test("comparison retains selections, group assumptions and detail navigation", async ({
  page,
}) => {
  await page.goto(`${base}?destination=mustang&travelers=4`);
  await page
    .getByLabel("Organic package results", { exact: true })
    .getByRole("button", {
      name: "Compare Demonstration Mustang journey 1",
      exact: true,
    })
    .click();
  // Curated Mustang packages rank first now; journey 2 sits on page 2.
  await page.getByRole("link", { name: "Next page" }).click();
  await expect(page).toHaveURL(/page=2/);
  await page
    .getByLabel("Organic package results", { exact: true })
    .getByRole("button", {
      name: "Compare Demonstration Mustang journey 2",
      exact: true,
    })
    .click();
  await page
    .getByRole("link", { name: "Compare selected (2/4)", exact: true })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Compare your journeys",
  );
  await expect(
    page
      .getByRole("table", { name: "Package comparison", exact: true })
      .getByRole("row")
      .filter({
        has: page.getByRole("rowheader", { name: "Agency", exact: true }),
      }),
  ).toContainText("Demonstration agency 1");
  await expect(
    page
      .getByRole("table", { name: "Package comparison", exact: true })
      .getByRole("row")
      .filter({
        has: page.getByRole("rowheader", {
          name: "Total for 4 travelers",
          exact: true,
        }),
      }),
  ).toContainText("NPR 40,600.00");
  await page
    .getByRole("link", { name: "Back to your search", exact: false })
    .click();
  await expect(
    page.getByRole("link", { name: "Compare selected (2/4)", exact: true }),
  ).toBeVisible();
});
test("details show honest gallery, group pricing, itinerary and unavailable inquiry", async ({
  page,
}) => {
  await page.goto(
    `${base}/demo-agency-0/demo-mustang-1?destination=mustang&travelers=4`,
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Demonstration Mustang journey 1",
  );
  await expect(page.getByText("NPR 40,600.00", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Day 1 · Demonstration itinerary day 1",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Ask the agency" }),
  ).toBeVisible();
  await expect(page.locator('input[type="email"]')).toHaveCount(1);
  await page
    .getByText("How the group total is calculated", { exact: true })
    .click();
  await expect(
    page.getByText("Base: NPR 10,000.00 per person.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Cancellation terms have not been specified.", {
      exact: false,
    }),
  ).toBeVisible();
});
test("unknown agency/package pairs cannot reveal another agency’s detail", async ({
  page,
}) => {
  const response = await page.goto(`${base}/demo-agency-9/demo-mustang-1`);
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(
    "Demonstration Mustang journey 1",
  );
});
test("empty, invalid and sanitized error states preserve useful recovery", async ({
  page,
}) => {
  await page.goto(`${base}?destination=dolpo`);
  await expect(
    page.getByRole("heading", { name: "No packages match these preferences" }),
  ).toBeVisible();
  await page.goto(`${base}?minBudget=100&maxBudget=10`);
  await expect(
    page.getByRole("heading", { name: "Check your search preferences" }),
  ).toBeVisible();
  await page.goto(`${base}?scenario=error`);
  await expect(
    page.getByRole("heading", { name: "Packages couldn’t be loaded" }),
  ).toBeVisible();
  await expect(page.locator("body")).not.toContainText(
    "Synthetic internal error",
  );
});
test("marketplace reflows at all six widths with enlarged text and keyboard filters", async ({
  page,
}) => {
  test.setTimeout(90000);
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${base}?destination=mustang&travelers=4`);
    if (width < 1024) {
      const filters = page.getByRole("button", {
        name: "Filters and dates",
        exact: false,
      });
      await filters.focus();
      await page.keyboard.press("Enter");
      await expect(filters).toHaveAttribute("aria-expanded", "true");
    }
    for (const size of ["100%", "200%"]) {
      await page.evaluate((value) => {
        document.documentElement.style.fontSize = value;
      }, size);
      const layout = await page.evaluate(() => ({
        fits: document.documentElement.scrollWidth <= innerWidth,
        overflow: [...document.querySelectorAll("body *")]
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width && (rect.right > innerWidth || rect.left < 0);
          })
          .slice(0, 12)
          .map((element) => ({
            tag: element.tagName,
            classes: element.className,
            text: element.textContent?.slice(0, 70),
            width: element.getBoundingClientRect().width,
          })),
      }));
      expect(
        layout.fits,
        `${width}px ${size}: ${JSON.stringify(layout.overflow)}`,
      ).toBe(true);
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "100%";
    });
  }
});
test("results, details and comparison pass automated desktop/mobile accessibility", async ({
  page,
}) => {
  test.setTimeout(90000);
  for (const width of [1440, 390])
    for (const url of [
      `${base}?destination=mustang&travelers=4`,
      `${base}/demo-agency-0/demo-mustang-1?travelers=4`,
      `${base}/compare?travelers=4&compare=demo-package-1,demo-package-2`,
    ]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(url, { waitUntil: "networkidle" });
      const filters = page.getByRole("button", {
        name: "Filters and dates",
        exact: false,
      });
      if (await filters.isVisible()) await filters.click();
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
    }
});
test("capture demonstration marketplace desktop/mobile screenshots", async ({
  page,
}) => {
  test.setTimeout(90000);
  await mkdir("test-results/marketplace", { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [1440, 390])
    for (const [name, path] of [
      ["search", `${base}?destination=mustang&travelers=4`],
      ["detail", `${base}/demo-agency-0/demo-mustang-1?travelers=4`],
      [
        "compare",
        `${base}/compare?travelers=4&compare=demo-package-1,demo-package-2`,
      ],
    ]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path!, { waitUntil: "networkidle" });
      await page.evaluate(async () => {
        document.querySelectorAll("img").forEach((img) => {
          img.loading = "eager";
        });
        await Promise.all([...document.images].map((img) => img.decode()));
        await document.fonts.ready;
      });
      await page.screenshot({
        path: `test-results/marketplace/demo-${name}-${width}.png`,
        fullPage: true,
      });
      await page.screenshot({
        path: `test-results/marketplace/demo-${name}-${width}-viewport.png`,
      });
    }
});
