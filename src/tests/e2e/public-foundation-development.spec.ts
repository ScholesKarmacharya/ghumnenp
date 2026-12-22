import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test.beforeEach(async ({ context }) => {
  await context.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});
for (const width of [320, 375, 390, 768, 1024, 1440, 1920])
  test(`card fallback reflow ${width}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/ui-preview/marketplace?scenario=card-empty-content");
    const card = page.locator("[data-package-card]").first();
    await expect(card).toBeVisible();
    for (const text of [
      "Package title not provided",
      "By Agency name not provided",
      "Destinations not specified",
      "A description has not been provided.",
      "Inclusions not specified.",
    ])
      await expect(card.getByText(text, { exact: true })).toBeVisible();
    for (const size of ["100%", "200%"]) {
      await page.evaluate((fontSize) => {
        document.documentElement.style.fontSize = fontSize;
      }, size);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect(
        await card
          .getByText("A description has not been provided.", { exact: true })
          .evaluate((node) => node.scrollHeight <= node.clientHeight),
      ).toBe(true);
      const frame = await card.locator(":scope > div").first().boundingBox();
      for (const text of [
        "Photo unavailable",
        "Explore the journey details below",
      ]) {
        const box = (await card
          .getByText(text, { exact: true })
          .boundingBox())!;
        expect(box.x).toBeGreaterThanOrEqual(frame!.x);
        expect(box.x + box.width).toBeLessThanOrEqual(
          frame!.x + frame!.width + 1,
        );
        expect(box.y + box.height).toBeLessThanOrEqual(
          frame!.y + frame!.height,
        );
      }
    }
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    await card.screenshot({
      path: info.outputPath(`card-empty-${width}.png`),
      style:
        "[data-site-header], nextjs-portal { visibility: hidden !important; }",
    });
  });
test("failed photographs retain the Sponsored label and readable fallbacks", async ({
  page,
}) => {
  await page.route("**/_next/image?**", (route) => route.abort());
  await page.goto("/ui-preview/marketplace?destination=mustang&travelers=4");
  const card = page
    .getByRole("region", { name: "Sponsored packages", exact: true })
    .locator("[data-package-card]");
  await expect(
    card.getByText("Photo unavailable", { exact: true }),
  ).toBeVisible();
  await expect(card.getByText("Sponsored", { exact: true })).toBeVisible();
  await expect(card.getByText(/Verified agency/)).toHaveCount(0);
});
test("long card descriptions remain factual and constrained with duplicate inclusions", async ({
  page,
}) => {
  await page.goto("/ui-preview/marketplace?scenario=card-long-content");
  const card = page.locator("[data-package-card]").first();
  const description = card.getByText(/Long factual description/);
  await expect(description).toBeVisible();
  expect((await description.textContent())!.length).toBeGreaterThan(1000);
  expect(
    await description.evaluate(
      (node) => getComputedStyle(node).webkitLineClamp,
    ),
  ).toBe("3");
  await expect(card.getByRole("listitem")).toHaveCount(2);
  await card
    .getByRole("button", { name: /Compare Long factual title/ })
    .click();
  await expect(
    page.getByRole("region", { name: "Comparison selection" }),
  ).toBeVisible();
});
