import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});

test("Production comparison stays unavailable for fixture scenarios, supplied IDs and shared URLs", async ({
  page,
}) => {
  for (const scenario of [
    "comparison-boundaries",
    "comparison-missing",
    "missing-images",
    "error",
  ]) {
    await page.goto(
      `/packages/compare?destination=mustang&departure=pokhara&travelers=7&season=Autumn&sort=price&page=2&compare=demo-package-1,private-package&scenario=${scenario}`,
    );
    await expect(
      page
        .getByRole("region", { name: "Comparison unavailable", exact: true })
        .getByRole("status"),
    ).toContainText("Package comparison is being prepared");
    await expect(page.getByRole("table")).toHaveCount(0);
    await expect(page.locator("[data-comparison-remove]")).toHaveCount(0);
    await expect(page.locator("main")).not.toContainText(
      /Demonstration agency|PRIVATE FIXTURE|NPR |Verified agency/,
    );
    const href = await page
      .getByRole("link", { name: "Refine your search", exact: true })
      .getAttribute("href");
    const query = new URL(href!, "http://localhost").searchParams;
    expect(query.get("destination")).toBe("mustang");
    expect(query.get("departure")).toBe("pokhara");
    expect(query.get("travelers")).toBe("7");
    expect(query.get("sort")).toBe("price");
    expect(query.get("page")).toBe("2");
    const brief = await page
      .getByRole("link", { name: "Create a personal trip brief", exact: true })
      .getAttribute("href");
    expect(
      Object.fromEntries(new URL(brief!, "http://localhost").searchParams),
    ).toEqual({
      q: "mustang",
      travelers: "7",
      hub: "Pokhara",
      season: "Autumn",
    });
  }
  await page
    .getByRole("button", { name: "Clear comparison", exact: true })
    .click();
  await expect(page).not.toHaveURL(/compare=/);
  expect(new URL(page.url()).searchParams.get("travelers")).toBe("7");
  for (const scenario of ["comparison-boundaries", "comparison-missing"])
    expect(
      (
        await page.goto(
          `/ui-preview/marketplace/compare?compare=demo-package-1,demo-package-2&scenario=${scenario}`,
        )
      )?.status(),
    ).toBe(404);
});

test("unavailable comparison is accessible and fits mobile, tablet and desktop", async ({
  page,
}) => {
  test.setTimeout(90000);
  await mkdir("test-results/marketplace-turn2c", { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(
      "/packages/compare?destination=mustang&travelers=4&departure=pokhara&season=Autumn",
      { waitUntil: "networkidle" },
    );
    for (const size of ["100%", "200%"]) {
      await page.evaluate((value) => {
        document.documentElement.style.fontSize = value;
      }, size);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "100%";
    });
    expect(
      (await page
        .getByRole("link", { name: "Refine your search", exact: true })
        .boundingBox())!.height,
    ).toBeGreaterThanOrEqual(44);
    if ([375, 1440].includes(width))
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
    await page.screenshot({
      path: `test-results/marketplace-turn2c/public-comparison-${width}.png`,
      fullPage: true,
    });
  }
});

test("invalid Production comparison preferences do not display fabricated comparisons", async ({
  page,
}) => {
  await page.goto(
    "/packages/compare?travelers=0&compare=demo-package-1,demo-package-2",
  );
  await expect(
    page.getByRole("heading", {
      name: "Check your comparison preferences",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Refine your search", exact: true }),
  ).toBeVisible();
});
