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
const compare = (page: Page, number = 1) =>
  page
    .getByLabel("Organic package results", { exact: true })
    .getByRole("button", {
      name: `Compare Demonstration Mustang journey ${number}`,
      exact: true,
    });

test("comparison and history preserve mobile disclosure and unsaved filters", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto(`${base}?destination=mustang&travelers=4`);
  const trigger = page.getByRole("button", {
    name: "Filters and dates",
    exact: false,
  });
  await trigger.click();
  await page.getByLabel("Departure city", { exact: true }).fill("pokhara");
  await page.getByLabel("Maximum budget", { exact: true }).fill("90000");
  await page.getByLabel("heritage", { exact: true }).check();
  await compare(page).click();
  await expect(page).toHaveURL(/compare=demo-package-1/);
  await expect(
    page
      .getByLabel("Organic package results", { exact: true })
      .getByRole("button", {
        name: "Remove Demonstration Mustang journey 1",
        exact: true,
      }),
  ).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByLabel("Departure city", { exact: true })).toHaveValue(
    "pokhara",
  );
  await expect(page.getByLabel("Maximum budget", { exact: true })).toHaveValue(
    "90000",
  );
  await expect(page.getByLabel("heritage", { exact: true })).toBeChecked();
  expect(new URL(page.url()).searchParams.has("departure")).toBe(false);
  await page.goBack();
  await expect(page).not.toHaveURL(/compare=/);
  await expect(page.getByLabel("Departure city", { exact: true })).toHaveValue(
    "pokhara",
  );
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.goForward();
  await expect(page).toHaveURL(/compare=demo-package-1/);
  await expect(page.getByLabel("Maximum budget", { exact: true })).toHaveValue(
    "90000",
  );
});

test("native GET forms accept repeated interest parameters", async ({
  page,
}) => {
  await page.goto(`${base}?destination=mustang&travelers=4`);
  await page.getByLabel("trekking", { exact: true }).check();
  await page.getByLabel("heritage", { exact: true }).check();
  await Promise.all([
    page.waitForURL((url) => url.searchParams.getAll("interests").length === 2),
    page
      .getByRole("form", { name: "Refine package search" })
      .evaluate((form) => HTMLFormElement.prototype.submit.call(form)),
  ]);
  await expect(page.getByLabel("trekking", { exact: true })).toBeChecked();
  await expect(page.getByLabel("heritage", { exact: true })).toBeChecked();
  await expect(
    page.getByRole("heading", { name: "Check your search preferences" }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "Apply filters", exact: true })
    .click();
  await expect(page).toHaveURL(/interests=trekking%2Cheritage/);
});

test("sidebar and empty-state reset retain applied group and comparisons; clearing comparisons retains drafts", async ({
  page,
}) => {
  for (const location of ["sidebar", "empty"]) {
    await page.goto(
      `${base}?destination=dolpo&travelers=7&season=Autumn&sort=price&compare=demo-package-1,demo-package-2`,
    );
    const reset =
      location === "sidebar"
        ? page
            .getByRole("form", { name: "Refine package search" })
            .getByRole("button", { name: "Clear all filters", exact: true })
        : page
            .getByRole("region", {
              name: "No packages match these preferences",
              exact: true,
            })
            .getByRole("button", { name: "Clear all filters", exact: true });
    await reset.click();
    await expect(page).not.toHaveURL(/destination=/);
    const query = new URL(page.url()).searchParams;
    expect(query.get("travelers")).toBe("7");
    expect(query.get("compare")).toBe("demo-package-1,demo-package-2");
    expect(query.has("season")).toBe(false);
    expect(query.has("sort")).toBe(false);
    await expect(page.getByLabel("Number of travelers")).toHaveValue("7");
    await page.getByLabel("Departure city", { exact: true }).fill("pokhara");
    await page
      .getByRole("button", { name: "Clear comparison", exact: true })
      .click();
    await expect(page).not.toHaveURL(/compare=/);
    await expect(
      page.getByLabel("Departure city", { exact: true }),
    ).toHaveValue("pokhara");
    expect(new URL(page.url()).searchParams.get("travelers")).toBe("7");
  }
});

test("applied filter changes restore the expected state on back and forward", async ({
  page,
}) => {
  await page.goto(`${base}?destination=mustang&travelers=4`);
  await page.getByLabel("Departure city", { exact: true }).fill("kathmandu");
  await page.getByLabel("Maximum budget", { exact: true }).fill("50000");
  await page
    .getByRole("button", { name: "Apply filters", exact: true })
    .click();
  await expect(page).toHaveURL(/maxBudget=50000.00/);
  await expect(page.locator("#package-results-title")).toBeFocused();
  await page.goBack();
  await expect(page.getByLabel("Departure city", { exact: true })).toHaveValue(
    "",
  );
  await expect(page.getByLabel("Maximum budget", { exact: true })).toHaveValue(
    "",
  );
  await page.goForward();
  await expect(page.getByLabel("Departure city", { exact: true })).toHaveValue(
    "kathmandu",
  );
  await expect(page.getByLabel("Maximum budget", { exact: true })).toHaveValue(
    "50000.00",
  );
});

for (const first of ["comparison", "filters"] as const) {
  test(`a delayed ${first} navigation prevents a stale overlapping update`, async ({
    page,
  }) => {
    await page.goto(
      `${base}?destination=mustang&travelers=4${first === "filters" ? "&compare=demo-package-1" : ""}`,
    );
    await page.getByLabel("Maximum budget", { exact: true }).fill("90000");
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
      const matches =
        first === "comparison"
          ? url.searchParams.has("compare")
          : url.searchParams.has("maxBudget");
      if (!intercepted && route.request().headers().rsc === "1" && matches) {
        intercepted = true;
        seen();
        await gate;
      }
      await route.continue();
    });
    const action =
      first === "comparison"
        ? compare(page).click()
        : page
            .getByRole("button", { name: "Apply filters", exact: true })
            .click();
    try {
      await requested;
      await expect(
        page.getByRole("button", { name: "Updating…", exact: true }),
      ).toBeDisabled();
      await expect(
        page
          .getByLabel("Organic package results", { exact: true })
          .getByRole("button", {
            name: "Compare Jomsom to Muktinath Explorer",
            exact: true,
          }),
      ).toBeDisabled();
      await expect(
        page.getByLabel("Maximum budget", { exact: true }),
      ).toBeDisabled();
      // Even a programmatic submit cannot bypass the shared synchronous lock.
      await page
        .getByRole("form", { name: "Refine package search" })
        .evaluate((form) => (form as HTMLFormElement).requestSubmit());
    } finally {
      release();
    }
    await action;
    await expect(page).toHaveURL(/compare=demo-package-1/);
    await expect(
      page.getByLabel("Maximum budget", { exact: true }),
    ).toBeEnabled();
    await expect(
      page.getByLabel("Maximum budget", { exact: true }),
    ).toHaveValue(first === "comparison" ? "90000" : "90000.00");
    if (first === "comparison") {
      expect(new URL(page.url()).searchParams.has("maxBudget")).toBe(false);
      await page
        .getByRole("button", { name: "Apply filters", exact: true })
        .click();
      await expect(page).toHaveURL(/maxBudget=90000.00/);
    } else {
      await compare(page, 2).click();
      await expect(page).toHaveURL(/compare=demo-package-1%2Cdemo-package-2/);
    }
    expect(new URL(page.url()).searchParams.get("maxBudget")).toBe("90000.00");
    expect(
      new URL(page.url()).searchParams.get("compare")?.split(","),
    ).toContain("demo-package-1");
  });
}

test("mobile validation links fields, focuses errors and restores disclosure-trigger focus", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(`${base}?destination=mustang&travelers=4`);
  const trigger = page.getByRole("button", {
    name: "Filters and dates",
    exact: false,
  });
  await trigger.focus();
  await trigger.press("Enter");
  const travelers = page.getByLabel("Number of travelers");
  await travelers.fill("0");
  await travelers.press("Enter");
  await expect(travelers).toHaveAttribute("aria-invalid", "true");
  await expect(travelers).toBeFocused();
  const description = await travelers.getAttribute("aria-describedby");
  expect(await page.locator(`[id="${description}"]`).textContent()).toContain(
    "1 to 10,000",
  );
  await travelers.fill("4");
  await page.getByLabel("Minimum budget", { exact: true }).fill("100");
  const maximum = page.getByLabel("Maximum budget", { exact: true });
  await maximum.fill("99");
  await maximum.press("Enter");
  await expect(maximum).toHaveAttribute("aria-invalid", "true");
  await expect(maximum).toBeFocused();
  await maximum.fill("200");
  await maximum.press("Enter");
  await expect(page).toHaveURL(/maxBudget=200.00/);
  await expect(page.locator("#package-results-title")).toBeFocused();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.getByLabel("Departure city", { exact: true }).focus();
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
});

test("clear filters also resets unapplied edits when the URL is already clear", async ({
  page,
}) => {
  await page.goto(`${base}?travelers=4`);
  await page.getByLabel("Destination", { exact: true }).fill("rara");
  await page
    .getByRole("button", { name: "Clear all filters", exact: true })
    .click();
  await expect(page.getByLabel("Destination", { exact: true })).toHaveValue("");
  await expect(page.getByLabel("Number of travelers")).toHaveValue("4");
});

test("refined filters reflow and remain accessible at requested widths", async ({
  page,
}) => {
  test.setTimeout(90000);
  await mkdir("test-results/marketplace-turn2a", { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${base}?destination=mustang&travelers=4`, {
      waitUntil: "networkidle",
    });
    if (width < 1024)
      await page
        .getByRole("button", { name: "Filters and dates", exact: false })
        .click();
    for (const size of ["100%", "200%"]) {
      await page.evaluate((value) => {
        document.documentElement.style.fontSize = value;
      }, size);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      expect(
        (await page
          .getByRole("button", { name: "Apply filters", exact: true })
          .boundingBox())!.height,
      ).toBeGreaterThanOrEqual(44);
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "100%";
    });
    if ([375, 1440].includes(width))
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
    await page
      .getByRole("button", { name: "Apply filters", exact: true })
      .scrollIntoViewIfNeeded();
    await page.screenshot({
      path: `test-results/marketplace-turn2a/filters-${width}.png`,
    });
  }
});
