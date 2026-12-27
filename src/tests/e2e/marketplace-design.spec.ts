import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

const base = "/ui-preview/marketplace";
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", (error) => messages.push(error.message));
  await page.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]));

test("keyboard chip removal preserves sort, group and comparison, resets page and supports history", async ({
  page,
}) => {
  await page.goto(
    `${base}?destination=mustang&travelers=4&sort=duration&page=2&compare=demo-package-1,demo-package-2`,
  );
  const chip = page.getByRole("button", {
    name: "Remove Mustang filter",
    exact: true,
  });
  await chip.focus();
  await chip.press("Enter");
  await expect(page).not.toHaveURL(/destination=/);
  const query = new URL(page.url()).searchParams;
  expect(query.has("page")).toBe(false);
  expect(query.get("sort")).toBe("duration");
  expect(query.get("travelers")).toBe("4");
  expect(query.get("compare")).toBe("demo-package-1,demo-package-2");
  await expect(page.locator("#package-results-title")).toBeFocused();
  await page.goBack();
  await expect(chip).toBeVisible();
  await expect(page).toHaveURL(/page=2/);
  await page.goForward();
  await expect(chip).toHaveCount(0);
});

test("interest and budget chips remove their own filters while leaving other choices intact", async ({
  page,
}) => {
  await page.goto(
    `${base}?destination=mustang&travelers=4&minBudget=0&maxBudget=90000&interests=heritage,trekking&sort=price`,
  );
  await page
    .getByRole("button", { name: "Remove Heritage filter", exact: true })
    .click();
  await expect(page).toHaveURL(/interests=trekking/);
  expect(new URL(page.url()).searchParams.get("maxBudget")).toBe("90000.00");
  await page
    .getByRole("group", { name: "Applied filters", exact: true })
    .getByRole("button", { name: /Remove Group budget:/ })
    .click();
  await expect(page).not.toHaveURL(/Budget=/);
  const query = new URL(page.url()).searchParams;
  expect(query.get("interests")).toBe("trekking");
  expect(query.get("destination")).toBe("mustang");
  expect(query.get("sort")).toBe("price");
});

test("date chip removal cannot leave invalid dependent availability", async ({
  page,
}) => {
  await page.goto(
    `${base}?destination=mustang&travelers=4&startsOn=2026-11-01&endsOn=2026-11-05&availability=confirmed&season=Autumn`,
  );
  await page
    .getByRole("button", {
      name: "Remove travel dates and date-based availability filter",
      exact: true,
    })
    .click();
  await expect(page).not.toHaveURL(/startsOn=/);
  const query = new URL(page.url()).searchParams;
  expect(query.has("endsOn")).toBe(false);
  expect(query.has("availability")).toBe(false);
  expect(query.get("season")).toBe("Autumn");
  await expect(
    page.getByRole("heading", { name: "Check your search preferences" }),
  ).toHaveCount(0);
});

test("sorting and pagination retain applied chips and comparison selections", async ({
  page,
}) => {
  await page.goto(
    `${base}?destination=mustang&travelers=4&compare=demo-package-1,demo-package-2`,
  );
  await page.getByLabel("Sort packages", { exact: true }).selectOption("price");
  await page
    .getByRole("button", { name: "Apply filters", exact: true })
    .click();
  await expect(page).toHaveURL(/sort=price/);
  await expect(
    page.getByText(
      "Sponsored placements are separate from your selected sort order.",
      { exact: true },
    ),
  ).toBeVisible();
  const titles = await page
    .getByLabel("Organic package results", { exact: true })
    .getByRole("heading", { level: 3 })
    .allTextContents();
  await page.getByRole("link", { name: "Next page", exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(
    page.getByRole("button", { name: "Remove Mustang filter", exact: true }),
  ).toBeVisible();
  expect(new URL(page.url()).searchParams.get("sort")).toBe("price");
  expect(new URL(page.url()).searchParams.get("compare")).toBe(
    "demo-package-1,demo-package-2",
  );
  expect(
    await page
      .getByLabel("Organic package results", { exact: true })
      .getByRole("heading", { level: 3 })
      .allTextContents(),
  ).not.toEqual(titles);
});

test("chip navigation shares the pending guard with filtering and comparison", async ({
  page,
}) => {
  await page.goto(`${base}?destination=mustang&departure=pokhara&travelers=4`);
  let release!: () => void;
  let seen!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested = new Promise<void>((resolve) => {
    seen = resolve;
  });
  let intercepted = false;
  await page.route("**/ui-preview/marketplace?**", async (route) => {
    const url = new URL(route.request().url());
    if (
      !intercepted &&
      route.request().headers().rsc === "1" &&
      !url.searchParams.has("departure")
    ) {
      intercepted = true;
      seen();
      await gate;
    }
    await route.continue();
  });
  const click = page
    .getByRole("button", { name: "Remove From Pokhara filter", exact: true })
    .click();
  try {
    await requested;
    await expect(
      page.getByRole("button", { name: "Remove Mustang filter", exact: true }),
    ).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "Updating…", exact: true }),
    ).toBeDisabled();
    await expect(
      page
        .getByLabel("Organic package results", { exact: true })
        .getByRole("button", {
          name: "Compare Lower Kali Gandaki Cultural Trail",
          exact: true,
        }),
    ).toBeDisabled();
  } finally {
    release();
  }
  await click;
  await expect(page).not.toHaveURL(/departure=/);
  expect(new URL(page.url()).searchParams.get("destination")).toBe("mustang");
});

test("missing photographs keep sponsorship visible and an unreviewed boolean never implies verification", async ({
  page,
}) => {
  await page.goto(
    `${base}?destination=mustang&travelers=4&scenario=missing-images`,
  );
  const sponsored = page
    .getByRole("region", { name: "Sponsored packages", exact: true })
    .locator("[data-package-card]");
  await expect(sponsored.getByText("Sponsored", { exact: true })).toBeVisible();
  await expect(
    sponsored.getByText("Photo unavailable", { exact: true }),
  ).toBeVisible();
  await expect(sponsored.getByRole("img")).toHaveCount(0);
  await expect(
    page.getByText(/Verified agency|Demo verification/i),
  ).toHaveCount(0);
  await expect(
    page
      .getByLabel("Organic package results", { exact: true })
      .getByText("Photo unavailable", { exact: true }),
  ).toHaveCount(6);
  await mkdir("test-results/marketplace-turn2b", { recursive: true });
  await sponsored.screenshot({
    path: "test-results/marketplace-turn2b/sponsored-no-photo.png",
    style: "nextjs-portal { visibility: hidden !important; }",
  });
});

test("failed image requests use the same readable fallback and preserve sponsorship", async ({
  page,
}) => {
  await page.route("**/_next/image?**", (route) => route.abort());
  await page.goto(`${base}?destination=mustang&travelers=4`);
  const sponsored = page
    .getByRole("region", { name: "Sponsored packages", exact: true })
    .locator("[data-package-card]");
  await expect(
    sponsored.getByText("Photo unavailable", { exact: true }),
  ).toBeVisible();
  await expect(sponsored.getByText("Sponsored", { exact: true })).toBeVisible();
});

test("marketplace design is responsive, accessible and uses comfortable control targets", async ({
  page,
}) => {
  test.setTimeout(120000);
  await mkdir("test-results/marketplace-turn2b", { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(`${base}?destination=mustang&travelers=4&season=Autumn`, {
      waitUntil: "networkidle",
    });
    await page.evaluate(async () => {
      await document.fonts.ready;
    });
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
    const chip = page.getByRole("button", {
      name: "Remove Mustang filter",
      exact: true,
    });
    expect((await chip.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    if ([375, 768, 1440].includes(width))
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
    await page.screenshot({
      path: `test-results/marketplace-turn2b/marketplace-${width}.png`,
      fullPage: true,
      style: "nextjs-portal { visibility: hidden !important; }",
    });
    const card = page
      .getByLabel("Organic package results", { exact: true })
      .locator("[data-package-card]")
      .first();
    await card
      .getByRole("link", { name: /View details/ })
      .scrollIntoViewIfNeeded();
    expect(
      (await card.getByRole("link", { name: /View details/ }).boundingBox())!
        .height,
    ).toBeGreaterThanOrEqual(44);
    await card.screenshot({
      path: `test-results/marketplace-turn2b/card-${width}.png`,
      style: "nextjs-portal { visibility: hidden !important; }",
    });
  }
});
