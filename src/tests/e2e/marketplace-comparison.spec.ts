import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

const base = "/ui-preview/marketplace";
const selected = "demo-package-1,demo-package-2,demo-package-3,demo-package-10";
const runtimeErrors = new WeakMap<Page, string[]>();
const action = (page: Page, number: number) =>
  page
    .getByLabel("Organic package results", { exact: true })
    .getByRole("button", {
      name: `Compare Demonstration Mustang journey ${number}`,
      exact: true,
    });
const remove = (page: Page, number: number) =>
  page.getByRole("button", {
    name: `Remove Demonstration Mustang journey ${number} from comparison`,
    exact: true,
  });
const matrix = (page: Page) =>
  page.getByRole("table", { name: "Package comparison", exact: true });
const row = (page: Page, label: string) =>
  matrix(page)
    .getByRole("row")
    .filter({ has: page.getByRole("rowheader", { name: label, exact: true }) });

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  runtimeErrors.set(page, errors);
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});
test.afterEach(({ page }) => expect(runtimeErrors.get(page)).toEqual([]));

test("four-slot selection and individual summary removal preserve unsaved filters", async ({
  page,
}) => {
  await page.goto(`${base}?destination=mustang&travelers=4&sort=price`);
  await page.getByLabel("Departure city", { exact: true }).fill("Dharan");
  await page.getByLabel("Maximum budget", { exact: true }).fill("90000");
  await page.getByLabel("heritage", { exact: true }).check();
  for (const number of [2, 4, 6, 10]) await action(page, number).click();
  await expect(
    page.getByRole("link", { name: "Compare selected (4/4)", exact: true }),
  ).toBeVisible();
  await expect(action(page, 8)).toBeDisabled();
  await expect(
    page
      .getByRole("region", { name: "Comparison selection", exact: true })
      .getByRole("listitem"),
  ).toHaveCount(4);
  await remove(page, 4).click();
  await expect(
    page.getByRole("link", { name: "Compare selected (3/4)", exact: true }),
  ).toBeVisible();
  await expect(action(page, 8)).toBeEnabled();
  await expect(page.getByLabel("Departure city", { exact: true })).toHaveValue(
    "Dharan",
  );
  await expect(page.getByLabel("Maximum budget", { exact: true })).toHaveValue(
    "90000",
  );
  await expect(page.getByLabel("heritage", { exact: true })).toBeChecked();
  const query = new URL(page.url()).searchParams;
  expect(query.get("sort")).toBe("price");
  expect(query.has("departure")).toBe(false);
  expect(query.get("compare")).toBe(
    "demo-package-2,demo-package-6,demo-package-10",
  );
});

test("unknown saved IDs never occupy valid slots or prevent eligible additions", async ({
  page,
}) => {
  await page.goto(
    `${base}?destination=mustang&travelers=4&compare=unknown-one,unknown-two,unknown-three,unknown-four`,
  );
  await expect(
    page.getByText("4 saved selections are unavailable", { exact: false }),
  ).toBeVisible();
  await expect(action(page, 1)).toBeEnabled();
  await action(page, 1).click();
  await expect(page).toHaveURL(/compare=demo-package-1/);
  expect(new URL(page.url()).searchParams.get("compare")).toBe(
    "demo-package-1",
  );
  await expect(
    page
      .getByRole("region", { name: "Comparison selection", exact: true })
      .getByRole("listitem"),
  ).toHaveCount(1);
});

test("inactive, unpublished and group-ineligible selections are omitted without exposing private text", async ({
  page,
}) => {
  await page.goto(
    `${base}/compare?travelers=4&startsOn=2026-11-01&compare=demo-package-1,demo-package-2,demo-package-3,demo-package-4&scenario=comparison-boundaries`,
  );
  await expect(
    page.getByText("1 of 4 packages selected", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("3 saved selections are unavailable", { exact: false }),
  ).toBeVisible();
  await expect(page.locator("main")).not.toContainText(
    "PRIVATE FIXTURE MUST NOT RENDER",
  );
  await expect(matrix(page)).toHaveCount(0);
  await page
    .getByRole("button", { name: "Clear unavailable selections", exact: true })
    .click();
  await expect(page).toHaveURL(/compare=demo-package-4/);
  expect(new URL(page.url()).searchParams.get("startsOn")).toBe("2026-11-01");
  expect(new URL(page.url()).searchParams.get("compare")).toBe(
    "demo-package-4",
  );
});

test("shareable URL order, individual removal and back/forward keep canonical search preferences", async ({
  page,
}) => {
  const query =
    "destination=mustang&departure=pokhara&travelers=4&minBudget=100&maxBudget=90000&minDays=5&maxDays=7&startsOn=2026-11-01&season=Autumn&interests=trekking&sort=price&page=2&compare=demo-package-10,demo-package-3,demo-package-2,demo-package-1";
  await page.goto(`${base}/compare?${query}`);
  const titles = matrix(page)
    .getByRole("columnheader")
    .getByRole("heading", { level: 3 });
  await expect(titles).toHaveText([
    "Demonstration Mustang journey 10",
    "Demonstration Mustang journey 3",
    "Demonstration Mustang journey 2",
    "Demonstration Mustang journey 1",
  ]);
  await remove(page, 3).click();
  await expect(
    page.getByText("3 of 4 packages selected", { exact: true }),
  ).toBeVisible();
  await expect(remove(page, 2)).toBeFocused();
  const after = new URL(page.url()).searchParams;
  for (const [key, value] of new URLSearchParams(query))
    if (key !== "compare")
      expect(after.get(key)).toBe(
        key.endsWith("Budget") ? `${value}.00` : value,
      );
  expect(after.get("compare")).toBe(
    "demo-package-10,demo-package-2,demo-package-1",
  );
  await page.goBack();
  await expect(titles).toHaveCount(4);
  await page.goForward();
  await expect(titles).toHaveCount(3);
  await page.reload();
  await expect(titles).toHaveCount(3);
});

test("comparison clear affects selections only", async ({ page }) => {
  await page.goto(
    `${base}/compare?destination=mustang&travelers=7&departure=pokhara&sort=duration&season=Autumn&page=2&compare=demo-package-1,demo-package-2`,
  );
  await page
    .getByRole("button", { name: "Clear comparison", exact: true })
    .click();
  await expect(
    page.getByText("0 of 4 packages selected", { exact: true }),
  ).toBeVisible();
  const query = new URL(page.url()).searchParams;
  expect(query.has("compare")).toBe(false);
  expect(query.get("travelers")).toBe("7");
  expect(query.get("destination")).toBe("mustang");
  expect(query.get("departure")).toBe("pokhara");
  expect(query.get("sort")).toBe("duration");
  expect(query.get("season")).toBe("Autumn");
  expect(query.get("page")).toBe("2");
});

test("mobile disclosure and unsent preferences survive comparison, removals and return navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto(
    `${base}?destination=mustang&travelers=4&season=Autumn&compare=demo-package-1,demo-package-2`,
  );
  const trigger = page.getByRole("button", {
    name: "Filters and dates",
    exact: false,
  });
  await trigger.click();
  await page.getByLabel("Departure city", { exact: true }).fill("Dharan");
  await page.getByLabel("Maximum budget", { exact: true }).fill("90000");
  await page.getByLabel("heritage", { exact: true }).check();
  await page
    .getByRole("link", { name: "Compare selected (2/4)", exact: true })
    .click();
  await expect(matrix(page)).toBeVisible();
  await remove(page, 2).click();
  await expect(
    page.getByText("1 of 4 packages selected", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Back to your search", exact: false })
    .click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByLabel("Departure city", { exact: true })).toHaveValue(
    "Dharan",
  );
  await expect(page.getByLabel("Maximum budget", { exact: true })).toHaveValue(
    "90000",
  );
  await expect(page.getByLabel("heritage", { exact: true })).toBeChecked();
  expect(new URL(page.url()).searchParams.has("departure")).toBe(false);
  expect(new URL(page.url()).searchParams.get("compare")).toBe(
    "demo-package-1",
  );
  await page.goBack();
  await expect(
    page.getByText("1 of 4 packages selected", { exact: true }),
  ).toBeVisible();
  await page.goBack();
  await expect(matrix(page)).toBeVisible();
  await page.goBack();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByLabel("Maximum budget", { exact: true })).toHaveValue(
    "90000",
  );
  await page.reload();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await expect(page.getByLabel("Maximum budget", { exact: true })).toHaveValue(
    "",
  );
  await expect(page.getByLabel("Departure city", { exact: true })).toHaveValue(
    "",
  );
});

test("keyboard removal restores useful focus and announces the changed selection", async ({
  page,
}) => {
  await page.goto(
    `${base}/compare?travelers=4&compare=demo-package-1,demo-package-2`,
  );
  // Let hydration settle first: focusing before hydration loses the node.
  await page.waitForLoadState("networkidle");
  await remove(page, 1).focus();
  await page.keyboard.press("Enter");
  await expect(remove(page, 2)).toBeFocused();
  await remove(page, 2).press("Enter");
  await expect(page.locator("#comparison-title")).toBeFocused();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Comparison selection updated." }),
  ).toContainText("0 packages selected for comparison.");
});

test("a pending comparison removal cannot be overwritten by overlapping controls", async ({
  page,
}) => {
  await page.goto(
    `${base}/compare?travelers=4&compare=demo-package-1,demo-package-2,demo-package-3`,
  );
  let release!: () => void;
  let seen!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested = new Promise<void>((resolve) => {
    seen = resolve;
  });
  let intercepted = false;
  await page.route("**/ui-preview/marketplace/compare?**", async (route) => {
    if (
      !intercepted &&
      route.request().headers().rsc === "1" &&
      new URL(route.request().url()).searchParams.get("compare") ===
        "demo-package-1,demo-package-2"
    ) {
      intercepted = true;
      seen();
      await gate;
    }
    await route.continue();
  });
  const click = remove(page, 3).click();
  try {
    await requested;
    await expect(remove(page, 1)).toBeDisabled();
    await expect(
      page.getByRole("button", { name: "Clear comparison", exact: true }),
    ).toBeDisabled();
    await expect(
      page.getByRole("link", { name: "Back to your search", exact: false }),
    ).toHaveAttribute("aria-disabled", "true");
    await page
      .getByRole("button", { name: "Clear comparison", exact: true })
      .evaluate((button) => (button as HTMLButtonElement).click());
  } finally {
    release();
  }
  await click;
  await expect(
    page.getByText("2 of 4 packages selected", { exact: true }),
  ).toBeVisible();
  expect(new URL(page.url()).searchParams.get("compare")).toBe(
    "demo-package-1,demo-package-2",
  );
});

test("invalid IDs, validation errors and repository failures remain honest and recoverable", async ({
  page,
}) => {
  for (const ids of [
    "unknown-one,private-two",
    "bad%2Fid,%3Cscript%3E",
    "demo-package-1,demo-package-1",
  ]) {
    await page.goto(`${base}/compare?travelers=4&compare=${ids}`);
    await expect(matrix(page)).toHaveCount(0);
    await expect(
      page.getByRole("link", { name: "Find packages to compare", exact: true }),
    ).toBeVisible();
  }
  await page.goto(
    `${base}/compare?travelers=0&compare=demo-package-1,demo-package-2`,
  );
  await expect(
    page.getByRole("heading", {
      name: "Check your comparison preferences",
      exact: true,
    }),
  ).toBeVisible();
  await expect(matrix(page)).toHaveCount(0);
  await page.goto(
    `${base}/compare?travelers=4&compare=demo-package-1,demo-package-2&scenario=error`,
  );
  await expect(
    page.getByRole("heading", {
      name: "Comparison could not be loaded",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator("main")).not.toContainText(
    "Synthetic internal error",
  );
});

test("comparison explicitly qualifies missing fields, incomplete quotes and sponsorship without images", async ({
  page,
}) => {
  await page.goto(
    `${base}/compare?travelers=4&compare=demo-package-1,demo-package-2&scenario=comparison-missing`,
  );
  for (const label of [
    "Agency",
    "Destinations & route",
    "Included",
    "Excluded",
    "Departure city",
  ])
    await expect(
      row(page, label).getByText("Not specified", { exact: true }),
    ).toHaveCount(2);
  await expect(row(page, "Total for 4 travelers")).toContainText(
    "Request Quote",
  );
  await expect(row(page, "Total for 4 travelers")).toContainText(
    "necessary excluded costs remain unpriced",
  );
  await expect(
    matrix(page).getByText("Photo unavailable", { exact: true }),
  ).toHaveCount(2);
  await expect(
    matrix(page).getByText("· Sponsored", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(/Verified agency|Demo verification/i),
  ).toHaveCount(0);
});

test("comparison reflows without page overflow and has readable, accessible keyboard scrolling", async ({
  page,
}) => {
  test.setTimeout(120000);
  await mkdir("test-results/marketplace-turn2c", { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(
      `${base}/compare?destination=mustang&travelers=4&compare=${selected}`,
      { waitUntil: "networkidle" },
    );
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(
        [...document.images].map((image) => image.decode().catch(() => {})),
      );
    });
    const scroll = page.getByRole("region", {
      name: "Scrollable package comparison",
      exact: true,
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
    expect(
      (await remove(page, 1).boundingBox())!.height,
    ).toBeGreaterThanOrEqual(44);
    if (width < 1024) {
      await scroll.focus();
      await scroll.press("ArrowRight");
      await expect
        .poll(() => scroll.evaluate((node) => node.scrollLeft))
        .toBeGreaterThan(0);
      await scroll.evaluate((node) => {
        node.scrollLeft = 0;
      });
    }
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: `test-results/marketplace-turn2c/comparison-${width}.png`,
      fullPage: true,
      style: "nextjs-portal { visibility: hidden !important; }",
    });
    if (width < 1024) {
      await scroll.evaluate((node) => {
        node.scrollLeft = node.scrollWidth;
      });
      await scroll.screenshot({
        path: `test-results/marketplace-turn2c/comparison-${width}-last-column.png`,
        style: "nextjs-portal { visibility: hidden !important; }",
      });
    }
  }
});
