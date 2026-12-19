import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";
test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});
test("prototype-like destination text is handled without a rendering error", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/packages?destination=constructor");
  await expect(
    page.getByRole("heading", { name: "A marketplace taking shape" }),
  ).toBeVisible();
  await page.goto("/packages?destination=__proto__");
  await expect(
    page.getByRole("heading", { name: "Check your search preferences" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});
test("public searches never fetch unverified inventory or expose demonstration data", async ({
  page,
}) => {
  const remote: string[] = [];
  page.on("request", (request) => {
    if (!["localhost", "127.0.0.1"].includes(new URL(request.url()).hostname))
      remote.push(request.url());
  });
  await page.goto(
    "/packages?destination=mustang&travelers=4&demo=true&scenario=error",
  );
  await expect(
    page.getByRole("heading", { name: "A marketplace taking shape" }),
  ).toBeVisible();
  await expect(page.locator("[data-package-card]")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(
    /Demonstration agency|NPR 40,600|0 matching packages/,
  );
  expect(remote).toEqual([]);
});
test("destination cards lead to real search routes", async ({ page }) => {
  await page.goto("/");
  await page.locator("#destinations article").first().getByRole("link").click();
  await expect(page).toHaveURL(/\/packages\?destination=mustang/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "mustang journeys",
  );
});
test("public detail and comparison do not infer access from supplied IDs", async ({
  page,
}) => {
  await page.goto(
    "/agencies/unapproved-agency/packages/private-package?travelers=4",
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Package information is not available yet",
  );
  await page.goto(
    "/packages/compare?compare=demo-package-1,private-package&travelers=4",
  );
  await expect(
    page
      .getByRole("region", { name: "Comparison unavailable", exact: true })
      .getByRole("status"),
  ).toContainText("Package comparison is being prepared");
  await expect(page.locator("main")).not.toContainText("Demonstration agency");
});
test("development marketplace fixtures return 404 in production", async ({
  page,
}) => {
  for (const path of [
    "/ui-preview/marketplace",
    "/ui-preview/marketplace/compare",
    "/ui-preview/marketplace/demo-agency-0/demo-mustang-1",
  ]) {
    expect((await page.goto(path))?.status()).toBe(404);
    await expect(page.locator("body")).not.toContainText(
      "Demonstration agency",
    );
  }
});
test("public search reflows, respects reduced motion and passes accessibility", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mkdir("test-results/marketplace", { recursive: true });
  for (const width of [320, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/packages?destination=mustang&travelers=4", {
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
        `${width}px ${size}`,
      ).toBe(true);
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "100%";
    });
    if ([390, 1440].includes(width)) {
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.screenshot({
        path: `test-results/marketplace/public-search-${width}.png`,
        fullPage: true,
      });
    }
  }
});

test("unavailable discovery carries supported preferences into the existing trip finder", async ({
  page,
}) => {
  await page.goto(
    "/packages?destination=Upper%20Mustang&departure=pokhara&travelers=7&season=Autumn&compare=demo-package-1,demo-package-2",
  );
  await expect(
    page.getByText("Live package comparison is not available yet.", {
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Compare selected/ }),
  ).toHaveCount(0);
  await expect(page.locator("[data-package-card]")).toHaveCount(0);
  const fallback = page.getByRole("link", {
    name: "Create a personal trip brief",
    exact: true,
  });
  const href = await fallback.getAttribute("href");
  const query = new URL(href!, "http://localhost").searchParams;
  expect(Object.fromEntries(query)).toEqual({
    q: "mustang",
    travelers: "7",
    hub: "Pokhara",
    season: "Autumn",
  });
  await fallback.click();
  await expect(page).toHaveURL(/#trip-finder$/);
  await expect(
    page
      .getByLabel("Destination idea", { exact: false })
      .filter({ visible: true }),
  ).toHaveValue("mustang");
  await expect(
    page.getByLabel("Number of travelers").filter({ visible: true }),
  ).toHaveValue("7");
  await expect(
    page.getByLabel("Preferred season").filter({ visible: true }),
  ).toHaveValue("Autumn");
  await expect(
    page
      .getByRole("form", { name: "Smart Trip Finder" })
      .getByRole("radio", { name: "Pokhara", exact: true })
      .filter({ visible: true }),
  ).toBeChecked();
});

test("an unsupported departure is disclosed without inventing a planner hub", async ({
  page,
}) => {
  await page.goto(
    "/packages?destination=rara&departure=Dharan&travelers=4&season=unknown",
  );
  await expect(
    page.getByText("Your departure city is not one of its preset hubs", {
      exact: false,
    }),
  ).toBeVisible();
  const href = await page
    .getByRole("link", { name: "Create a personal trip brief", exact: true })
    .getAttribute("href");
  expect(
    Object.fromEntries(new URL(href!, "http://localhost").searchParams),
  ).toEqual({ q: "rara", travelers: "4" });
});

test("native interests and accessible invalid-query feedback retain strict validation", async ({
  page,
}) => {
  await page.goto(
    "/packages?destination=mustang&travelers=4&interests=trekking&interests=heritage",
  );
  await expect(page.getByLabel("trekking", { exact: true })).toBeChecked();
  await expect(page.getByLabel("heritage", { exact: true })).toBeChecked();
  await expect(
    page.getByRole("heading", { name: "A marketplace taking shape" }),
  ).toBeVisible();
  for (const [query, label] of [
    ["destination=Kathmandu%20%26%20Bandipur", "Destination"],
    ["travelers=0", "Number of travelers"],
    ["startsOn=2026-02-30", "Departure date"],
    ["minBudget=100&maxBudget=99", "Maximum budget"],
  ]) {
    await page.goto(`/packages?${query}`);
    await expect(
      page.getByRole("heading", { name: "Check your search preferences" }),
    ).toBeVisible();
    const field = page.getByLabel(label!, {
      exact: label !== "Number of travelers",
    });
    await expect(field).toHaveAttribute("aria-invalid", "true");
    expect(await field.getAttribute("aria-describedby")).toMatch(/-error$/);
  }
});

test("capture honest public marketplace states at requested responsive widths", async ({
  page,
}) => {
  test.setTimeout(90000);
  await mkdir("test-results/marketplace-turn2a", { recursive: true });
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [320, 375, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(
      "/packages?destination=mustang&travelers=4&departure=pokhara&season=Autumn",
      { waitUntil: "networkidle" },
    );
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: `test-results/marketplace-turn2a/public-${width}-viewport.png`,
    });
    if (width < 1024)
      await page
        .getByRole("button", { name: "Filters and dates", exact: false })
        .click();
    await expect(
      page.getByRole("button", { name: "Apply filters", exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: `test-results/marketplace-turn2a/public-${width}-full.png`,
      fullPage: true,
    });
  }
});

test("presentation fixture parameters cannot activate Production inventory; chips retain planner context", async ({
  page,
}) => {
  await page.goto(
    "/packages?destination=mustang&departure=pokhara&travelers=7&season=Autumn&sort=price&compare=demo-package-1&scenario=missing-images",
  );
  await expect(page.locator("[data-package-card]")).toHaveCount(0);
  await expect(
    page.getByText(
      /Demonstration agency|Demonstration Mustang|Verified agency/,
    ),
  ).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "A marketplace taking shape" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Remove From Pokhara filter", exact: true })
    .click();
  await expect(page).not.toHaveURL(/departure=/);
  expect(new URL(page.url()).searchParams.get("sort")).toBe("price");
  const href = await page
    .getByRole("link", { name: "Create a personal trip brief", exact: true })
    .getAttribute("href");
  expect(
    Object.fromEntries(new URL(href!, "http://localhost").searchParams),
  ).toEqual({ q: "mustang", travelers: "7", season: "Autumn" });
});
