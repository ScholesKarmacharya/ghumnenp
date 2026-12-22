import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

const base = "/ui-preview/marketplace";
const detail = `${base}/demo-agency-0/demo-mustang-1`;
const title = "Demonstration Mustang journey 1";
const failures = new WeakMap<Page, string[]>();
const disclosure = (page: Page) =>
  page.getByRole("button", { name: "Filters and dates", exact: false });
const budget = (page: Page) =>
  page.getByLabel("Maximum budget", { exact: true });
const wildlife = (page: Page) =>
  page.getByRole("checkbox", { name: "wildlife", exact: true });
const first = (page: Page) =>
  page
    .getByLabel("Organic package results", { exact: true })
    .getByRole("link", { name: title, exact: true });
const back = (page: Page) =>
  page.getByRole("link", { name: "← Back to your search", exact: true });
const add = (page: Page) =>
  page.getByRole("button", { name: `Add to Compare: ${title}`, exact: true });
const remove = (page: Page) =>
  page.getByRole("button", {
    name: `Remove from Compare: ${title}`,
    exact: true,
  });
const compare = (page: Page, count: number) =>
  page.getByRole("link", {
    name: `Compare selected (${count}/4)`,
    exact: true,
  });

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  failures.set(page, errors);
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});
test.afterEach(({ page }) => expect(failures.get(page)).toEqual([]));

async function editDraft(page: Page) {
  if (
    (await disclosure(page).isVisible()) &&
    (await disclosure(page).getAttribute("aria-expanded")) !== "true"
  )
    await disclosure(page).click();
  await budget(page).fill("90000");
  await wildlife(page).check();
}
async function expectDraft(page: Page) {
  await expect(budget(page)).toHaveValue("90000");
  await expect(wildlife(page)).toBeChecked();
  const applied = new URL(page.url()).searchParams;
  expect(applied.has("maxBudget")).toBe(false);
  expect(applied.has("interests")).toBe(false);
}

test("drafts and disclosure survive detail, comparison, selection edits and browser history without being applied", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto(
    `${base}?destination=mustang&travelers=4&season=Autumn&compare=demo-package-2`,
  );
  await editDraft(page);
  await first(page).click();
  await expect(page.locator("#package-detail-title")).toBeFocused();
  await add(page).focus();
  await page.keyboard.press("Enter");
  await expect(remove(page)).toHaveAttribute("aria-pressed", "true");
  await expect(remove(page)).toBeFocused();
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Comparison selection updated." }),
  ).toBeVisible();
  await compare(page, 2).click();
  await expect(
    page.getByRole("table", { name: "Package comparison", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: title, exact: true }).click();
  await remove(page).click();
  await expect(add(page)).toBeVisible();
  expect(new URL(page.url()).searchParams.get("compare")).toBe(
    "demo-package-2",
  );
  await back(page).click();
  await expect(disclosure(page)).toHaveAttribute("aria-expanded", "true");
  await expectDraft(page);
  await expect(page.locator("#package-results-title")).toBeFocused();
  await page.goBack();
  await expect(add(page)).toBeVisible();
  await page.goForward();
  await expect(disclosure(page)).toHaveAttribute("aria-expanded", "true");
  await expectDraft(page);
  expect(new URL(page.url()).searchParams.get("season")).toBe("Autumn");
  expect(new URL(page.url()).searchParams.get("compare")).toBe(
    "demo-package-2",
  );
});

test("refresh and a direct detail link restore applied preferences only", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto(
    `${base}?destination=mustang&travelers=4&compare=demo-package-2`,
  );
  await editDraft(page);
  await first(page).click();
  await expect(page.locator("#package-detail-title")).toBeFocused();
  const shared = page.url();
  expect(new URL(shared).searchParams.has("maxBudget")).toBe(false);
  const other = await context.newPage();
  await other.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
  await other.setViewportSize({ width: 375, height: 900 });
  await other.goto(shared);
  await back(other).click();
  await expect(disclosure(other)).toHaveAttribute("aria-expanded", "false");
  await disclosure(other).click();
  await expect(budget(other)).toHaveValue("");
  await expect(wildlife(other)).not.toBeChecked();
  await other.close();
  await page.reload();
  await back(page).click();
  await expect(disclosure(page)).toHaveAttribute("aria-expanded", "false");
  await disclosure(page).click();
  await expect(budget(page)).toHaveValue("");
  await expect(wildlife(page)).not.toBeChecked();
});

test("applying changes invalidates the earlier draft instead of restoring it to a different search", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto(`${base}?destination=mustang&travelers=4`);
  await editDraft(page);
  await first(page).click();
  await back(page).click();
  await page
    .getByRole("button", { name: "Apply filters", exact: true })
    .click();
  await expect(page).toHaveURL(/maxBudget=90000.00/);
  expect(new URL(page.url()).searchParams.get("interests")).toBe("wildlife");
  await page.goBack();
  await expect(budget(page)).toHaveValue("");
  await expect(wildlife(page)).not.toBeChecked();
});

test("leaving the marketplace discards a captured draft", async ({ page }) => {
  await page.goto(`${base}?destination=mustang&travelers=4`);
  await editDraft(page);
  await first(page).click();
  await expect(page.locator("#package-detail-title")).toBeFocused();
  await page
    .getByRole("link", { name: "Ghumne, home", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/$/);
  await page.goBack();
  await back(page).click();
  await expect(budget(page)).toHaveValue("");
  await expect(wildlife(page)).not.toBeChecked();
});

test("four eligible slots block additions, allow removal and retain canonical applied preferences", async ({
  page,
}) => {
  const ids = "demo-package-2,demo-package-3,demo-package-4,demo-package-10";
  await page.goto(
    `${detail}?destination=mustang&departure=kathmandu&travelers=4&season=Autumn&sort=price&page=2&compare=${ids}`,
  );
  await expect(add(page)).toBeDisabled();
  await expect(
    page.getByText("All four comparison slots are filled.", { exact: false }),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: "Remove Demonstration Mustang journey 2 from comparison",
      exact: true,
    })
    .click();
  await expect(add(page)).toBeEnabled();
  await add(page).click();
  await expect(remove(page)).toBeVisible();
  const applied = new URL(page.url()).searchParams;
  expect(applied.get("compare")).toBe(
    "demo-package-3,demo-package-4,demo-package-10,demo-package-1",
  );
  expect(Object.fromEntries(applied)).toMatchObject({
    destination: "mustang",
    departure: "kathmandu",
    travelers: "4",
    season: "Autumn",
    sort: "price",
    page: "2",
  });
  await remove(page).click();
  await expect(add(page)).toBeEnabled();
  await page.goBack();
  await expect(remove(page)).toBeVisible();
  await page.goForward();
  await expect(add(page)).toBeVisible();
});

test("ineligible and missing IDs never consume detail comparison slots or expose private fixtures", async ({
  page,
}) => {
  await page.goto(
    `${base}/demo-agency-3/demo-mustang-4?travelers=4&startsOn=2026-11-01&compare=demo-package-1,demo-package-2,demo-package-3,unknown&scenario=comparison-boundaries`,
  );
  await expect(
    page.getByText("4 saved selections are unavailable", { exact: false }),
  ).toBeVisible();
  const button = page.getByRole("button", {
    name: "Add to Compare: Demonstration Mustang journey 4",
    exact: true,
  });
  await expect(button).toBeEnabled();
  await expect(page.locator("main")).not.toContainText(
    "PRIVATE FIXTURE MUST NOT RENDER",
  );
  await button.click();
  await expect(
    page.getByRole("button", {
      name: "Remove from Compare: Demonstration Mustang journey 4",
      exact: true,
    }),
  ).toBeVisible();
  expect(new URL(page.url()).searchParams.get("compare")).toBe(
    "demo-package-4",
  );
  await expect(
    page
      .getByRole("region", { name: "Comparison selection", exact: true })
      .getByRole("listitem"),
  ).toHaveCount(1);
});

test("overlapping detail selection and navigation cannot overwrite the first operation", async ({
  page,
}) => {
  await page.goto(`${detail}?travelers=4&compare=demo-package-2`);
  let release!: () => void;
  let seen!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  const requested = new Promise<void>((resolve) => {
    seen = resolve;
  });
  let intercepted = false;
  await page.route(
    "**/ui-preview/marketplace/demo-agency-0/demo-mustang-1?**",
    async (route) => {
      if (
        !intercepted &&
        route.request().headers().rsc === "1" &&
        new URL(route.request().url()).searchParams.get("compare") ===
          "demo-package-2,demo-package-1"
      ) {
        intercepted = true;
        seen();
        await gate;
      }
      await route.continue();
    },
  );
  const click = add(page).click();
  try {
    await requested;
    await expect(back(page)).toHaveAttribute("aria-disabled", "true");
    await expect(
      page.getByRole("button", { name: "Clear comparison", exact: true }),
    ).toBeDisabled();
    await back(page).evaluate((anchor) =>
      (anchor as HTMLAnchorElement).click(),
    );
    await page
      .getByRole("button", { name: "Clear comparison", exact: true })
      .evaluate((button) => (button as HTMLButtonElement).click());
  } finally {
    release();
  }
  await click;
  await expect(remove(page)).toBeVisible();
  expect(new URL(page.url()).pathname).toBe(
    `${base}/demo-agency-0/demo-mustang-1`,
  );
  expect(new URL(page.url()).searchParams.get("compare")).toBe(
    "demo-package-2,demo-package-1",
  );
});

for (const width of [320, 375, 768, 1440])
  test(`detail comparison is readable, keyboard accessible and preserves drafts at ${width}px`, async ({
    page,
  }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(
      `${base}?destination=mustang&travelers=4&compare=demo-package-2`,
    );
    await editDraft(page);
    await first(page).focus();
    await page.keyboard.press("Enter");
    await add(page).focus();
    await page.keyboard.press("Space");
    await expect(remove(page)).toBeFocused();
    for (const size of ["100%", "200%"]) {
      await page.evaluate((value) => {
        document.documentElement.style.fontSize = value;
      }, size);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect((await remove(page).boundingBox())!.height).toBeGreaterThanOrEqual(
        44,
      );
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "100%";
    });
    expect(
      (
        await new AxeBuilder({ page })
          .include("main")
          .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    await mkdir("test-results/marketplace-turn3c", { recursive: true });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({
      path: `test-results/marketplace-turn3c/detail-comparison-${width}.png`,
      fullPage: true,
      style: "nextjs-portal { visibility: hidden !important; }",
    });
    await page.screenshot({
      path: `test-results/marketplace-turn3c/detail-comparison-${width}-viewport.png`,
      style: "nextjs-portal { visibility: hidden !important; }",
    });
    await back(page).press("Enter");
    if (width < 1024)
      await expect(disclosure(page)).toHaveAttribute("aria-expanded", "true");
    await expectDraft(page);
  });
