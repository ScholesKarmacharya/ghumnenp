import { openDiscoverShortcuts } from "./helpers/discover-navigation";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { expectReducedMotionSettled } from "./helpers/reduced-motion";

async function showAllPreferences(page: Page) {
  const section = page.locator("#trip-finder");
  await expect(section).toHaveCount(1);
  const button = section.getByRole("button", {
    name: "Show all preferences",
    exact: true,
  });
  await expect(
    section.getByRole("button", {
      name: /^(Show all preferences|Use guided steps)$/,
    }),
  ).toBeEnabled();
  if (await button.count()) await button.click();
  await expect(
    section.getByRole("button", { name: "Use guided steps", exact: true }),
  ).toBeVisible();
}

const runtimeErrors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  runtimeErrors.set(page, errors);
  page.on("pageerror", (error) => errors.push(error.message));
  // Homepage validation is entirely local, including images and fonts.
  await page.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});
test.afterEach(({ page }) => {
  expect(runtimeErrors.get(page)).toEqual([]);
});

test("homepage preserves the approved section order and honest inventory boundaries", async ({
  page,
}) => {
  const remote: string[] = [];
  const errors: string[] = [];
  page.on("request", (request) => {
    if (!["localhost", "127.0.0.1"].includes(new URL(request.url()).hostname))
      remote.push(request.url());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  expect((await page.goto("/"))?.status()).toBe(200);
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Your next story starts in Nepal.",
  );
  await expect(page.locator("main > section")).toHaveCount(9);
  await expect(page.locator("#recent-title")).toHaveCount(0);
  await expect(page.locator("[data-journey-preview]")).toHaveCount(6);
  await expect(
    page.getByText("These are itinerary ideas, not agency offers.", {
      exact: false,
    }),
  ).toBeVisible();
  await expect(page.locator("main")).not.toContainText(
    /100% Licensed|42 Matched|NPR 145,000|Highland Sherpa|Dawa Norbu|0%|protection escrow/,
  );
  await expect(page).toHaveTitle("Discover Nepal. Plan your journey. | Ghumne");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /personal trip brief/,
  );
  expect(remote).toEqual([]);
  expect(errors).toEqual([]);
  await expect(
    page.getByRole("img", {
      name: "Sunset over the Himalayan ridges of Langtang National Park, Nepal",
    }),
  ).toHaveAttribute("fetchpriority", "high");
});

test("homepage search opens package discovery and preserves preferences", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("combobox", { name: "Destination or attraction", exact: true })
    .fill("Pokhara");
  await page
    .getByLabel("Starting hub", { exact: true })
    .selectOption("Pokhara");
  await page
    .getByLabel("Season preference", { exact: true })
    .selectOption("Winter");
  await page.getByLabel("Travelers", { exact: true }).fill("4");
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(page).toHaveURL(/\/packages\?destination=pokhara/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "pokhara journeys",
  );
  await expect(page.getByLabel("Departure city", { exact: true })).toHaveValue(
    "pokhara",
  );
  await expect(page.getByLabel("Number of travelers")).toHaveValue("4");
  await expect(
    page.getByText("Season preference: Winter.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "A marketplace taking shape" }),
  ).toBeVisible();
  await page.goto("/?q=unavailable-place#destinations");
  await expect(
    page.getByRole("heading", { name: "A new direction awaits" }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Explore all previews" }).click();
  await expect(page.locator("#destinations article")).toHaveCount(5);
});

test("itinerary filters, empty-state recovery, and preview links work", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Annapurna", exact: true }).click();
  await expect(page.locator("[data-journey-preview]")).toHaveCount(1);
  await page.getByRole("button", { name: "1–7 Days" }).click();
  await expect(
    page.getByRole("heading", { name: "No preview matches these filters" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator("[data-journey-preview]")).toHaveCount(6);
  await page
    .locator("[data-journey-preview]")
    .first()
    .getByRole("link", { name: "Plan a similar trip" })
    .click();
  await expect(page).toHaveURL(/q=mustang.*#trip-finder$/);
  await expect(page.locator("#finder-title:visible")).toBeFocused();
  await showAllPreferences(page);
  await expect(
    page
      .getByLabel("Destination idea", { exact: false })
      .filter({ visible: true }),
  ).toHaveValue("mustang");
});

test("trip finder creates and downloads an honest brief and clears stale output", async ({
  page,
}) => {
  await page.goto("/");
  await showAllPreferences(page);
  await page.getByLabel("Destination idea", { exact: false }).fill("Rara Lake");
  await page.getByLabel("Number of travelers").fill("4");
  await page.getByRole("button", { name: "Create my trip brief" }).click();
  await expect(
    page.getByRole("heading", { name: "Your journey, taking shape." }),
  ).toBeVisible();
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Download your trip brief" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("ghumne-trip-brief.txt");
  const path = await download.path();
  const brief = await readFile(path!, "utf8");
  expect(brief).toContain("Destination idea: Rara Lake");
  expect(brief).toContain("Travelers: 4");
  expect(brief).toContain(
    "not a quote, booking, reservation, or confirmed itinerary",
  );
  await page.getByLabel("Number of travelers").fill("3");
  await expect(
    page.getByRole("link", { name: "Download your trip brief" }),
  ).toHaveCount(0);
});

for (const [place, canonical] of [
  ["Mugu, Karnali", "rara"],
  ["Kathmandu & Bandipur", "bandipur"],
] as const) {
  test(`${place} seeds a supported destination and preserves planner choices through discovery`, async ({
    page,
  }) => {
    await page.goto("/?hub=Pokhara&season=Autumn&travelers=5");
    await showAllPreferences(page);
    const planner = page.getByRole("form", { name: "Smart Trip Finder" });
    await planner
      .getByRole("radio", { name: "Biratnagar", exact: true })
      .check();
    await planner.getByLabel("Preferred season").selectOption("Winter");
    await planner.getByLabel("Number of travelers").fill("7");
    await planner
      .getByRole("radio", { name: "15+ days", exact: false })
      .check();
    await planner
      .getByRole("radio", { name: "NPR 200,000+", exact: true })
      .check();
    await planner
      .getByRole("checkbox", { name: "High-altitude trekking" })
      .uncheck();
    await planner
      .getByRole("checkbox", { name: "Wildlife & jungles" })
      .uncheck();
    await page
      .locator("[data-journey-preview]")
      .filter({ hasText: place })
      .getByRole("link", { name: "Plan a similar trip" })
      .click();
    await expect(page.locator("#finder-title:visible")).toBeFocused();
    await showAllPreferences(page);
    await expect(
      planner
        .getByLabel("Destination idea", { exact: false })
        .filter({ visible: true }),
    ).toHaveValue(canonical);
    await expect(
      planner
        .getByRole("radio", { name: "Biratnagar", exact: true })
        .filter({ visible: true }),
    ).toBeChecked();
    await expect(
      planner.getByLabel("Preferred season").filter({ visible: true }),
    ).toHaveValue("Winter");
    await expect(
      planner.getByLabel("Number of travelers").filter({ visible: true }),
    ).toHaveValue("7");
    await expect(
      planner
        .getByRole("radio", { name: "15+ days", exact: false })
        .filter({ visible: true }),
    ).toBeChecked();
    await expect(
      planner
        .getByRole("radio", { name: "NPR 200,000+", exact: true })
        .filter({ visible: true }),
    ).toBeChecked();
    await expect(
      planner
        .getByRole("checkbox")
        .filter({ visible: true })
        .and(page.locator(":checked")),
    ).toHaveCount(0);
    await page.getByRole("button", { name: "Create my trip brief" }).click();
    await page
      .getByRole("link", { name: "Browse packages with these preferences" })
      .click();
    await expect(page).toHaveURL(/\/packages\?/);
    const query = new URL(page.url()).searchParams;
    expect(query.get("destination")).toBe(canonical);
    expect(query.get("departure")).toBe("biratnagar");
    expect(query.get("season")).toBe("Winter");
    expect(query.get("travelers")).toBe("7");
    expect(query.get("minDays")).toBe("15");
    expect(query.get("maxDays")).toBeNull();
    expect(query.get("minBudget")).toBe("200000.00");
    await expect(
      page.getByRole("heading", { name: "Check your search preferences" }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "A marketplace taking shape" }),
    ).toBeVisible();
  });
}

test("itinerary selection keeps an explicit destination and the latest preferences from either form", async ({
  page,
}) => {
  await page.goto("/");
  await showAllPreferences(page);
  await page.getByLabel("Destination idea", { exact: false }).fill("Pokhara");
  await page.getByLabel("Number of travelers").fill("6");
  // Later hero edits are also deliberate preferences, not defaults to discard.
  await page
    .getByLabel("Starting hub", { exact: true })
    .selectOption("Pokhara");
  await page
    .getByLabel("Season preference", { exact: true })
    .selectOption("Autumn");
  await page.getByLabel("Travelers", { exact: true }).fill("8");
  // A still later planner edit takes precedence over that hero field.
  await page.getByLabel("Number of travelers").fill("9");
  await page.locator('[data-planning-destination="rara"]').click();
  await expect(page.locator("#finder-title:visible")).toBeFocused();
  await showAllPreferences(page);
  await expect(
    page
      .getByLabel("Destination idea", { exact: false })
      .filter({ visible: true }),
  ).toHaveValue("Pokhara");
  await expect(
    page.getByLabel("Number of travelers").filter({ visible: true }),
  ).toHaveValue("9");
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

test("an invalid explicit group size cannot be silently replaced by itinerary navigation", async ({
  page,
}) => {
  await page.goto("/");
  await showAllPreferences(page);
  await page.getByLabel("Number of travelers").fill("0");
  await page.locator('[data-planning-destination="rara"]').click();
  await expect(page).toHaveURL("/");
  await expect(page.getByLabel("Number of travelers")).toHaveValue("0");
  await expect(page.locator("#finder-travelers-error")).toContainText(
    "Enter a whole number",
  );
});

test("Western Nepal and heritage filters reflect their itinerary metadata", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Western Nepal", exact: true })
    .click();
  await expect(page.locator("[data-journey-preview]")).toHaveCount(1);
  await expect(page.locator("[data-journey-preview]")).toContainText(
    "Mugu, Karnali",
  );
  await page.getByRole("button", { name: "8–14 Days" }).click();
  await expect(page.locator("[data-journey-preview]")).toHaveCount(1);
  await page.getByRole("button", { name: "1–7 Days" }).click();
  await expect(
    page.getByRole("heading", { name: "No preview matches these filters" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Heritage", exact: true }).click();
  await expect(page.locator("[data-journey-preview]")).toHaveCount(1);
  await expect(page.locator("[data-journey-preview]")).toContainText(
    "Kathmandu & Bandipur",
  );
});

test("photography links have a contrasting keyboard focus indicator", async ({
  page,
}) => {
  await page.goto("/");
  for (const link of [
    page.getByRole("link", { name: "Create your trip brief", exact: true }),
    page.getByRole("link", { name: "Explore Rara Lake packages", exact: true }),
  ]) {
    await link.focus();
    await expect(link).toHaveCSS("outline-color", "rgb(255, 255, 255)");
    await expect(link).toHaveCSS("outline-width", "3px");
    await expect(link).toHaveCSS(
      "box-shadow",
      "rgb(23, 61, 56) 0px 0px 0px 6px",
    );
    await link.hover();
    await expect(link).toHaveCSS(
      "box-shadow",
      "rgb(23, 61, 56) 0px 0px 0px 6px",
    );
  }
});

test("mobile navigation and sourced guide links work with the keyboard", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Open navigation" });
  await menu.click();
  await expect(
    page.getByRole("navigation", { name: "Mobile", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  const guide = page
    .locator("#travel-guides")
    .getByRole("link", { name: "Read destination guide", exact: false })
    .first();
  await guide.scrollIntoViewIfNeeded();
  await guide.focus();
  await expect(guide).toBeFocused();
  await guide.press("Enter");
  await expect(page).toHaveURL(/\/destinations\/mustang$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Mustang");
});

test("planning link has restrained hover feedback and scrolls with keyboard focus", async ({
  page,
}) => {
  await page.goto("/");
  const link = page
    .locator("main > section:first-child")
    .getByRole("link", { name: "Create your trip brief" });
  await link.hover();
  await expect(link).toHaveCSS("border-color", "rgb(194, 106, 67)");
  await expect(link).not.toHaveCSS("box-shadow", "none");
  await expect(link).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, -2)");
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#trip-finder$/);
  await expect(page.locator("#finder-title")).toBeFocused();
  const panel = page.locator("[data-finder-panel]");
  await expect(panel).toHaveAttribute("data-planning-highlighted", "true");
  await expect
    .poll(async () => {
      const box = await panel.boundingBox();
      const header = await page.locator("header").boundingBox();
      return Math.round((box?.y ?? 0) - (header?.height ?? 0));
    })
    .toBe(24);
  const before = await panel.boundingBox();
  await expect(panel).not.toHaveAttribute("data-planning-highlighted", "true");
  const after = await panel.boundingBox();
  expect(after?.height).toBe(before?.height);
  expect(after?.y).toBe(before?.y);
});

test("reduced motion keeps content visible and planning navigation immediate", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hero = page.locator(".home-hero-image");
  await expect(hero).toHaveCSS("animation-name", "none");
  const link = page
    .locator("main > section:first-child")
    .getByRole("link", { name: "Create your trip brief" });
  await link.hover();
  await expect(link).toHaveCSS("transform", "none");
  await link.click();
  await expect(page.locator("#finder-title")).toBeFocused();
  await expect(page.locator("[data-finder-panel]")).toHaveAttribute(
    "data-planning-highlighted",
    "true",
  );
  await expectReducedMotionSettled(page);
});

test("repeated planning activation does not restart the panel highlight", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.install();
  await page.goto("/");
  await openDiscoverShortcuts(page);
  const navLink = page
    .getByRole("navigation", { name: "Primary", exact: true })
    .getByRole("link", { name: "Find My Trip" });
  const panel = page.locator("[data-finder-panel]");
  await navLink.focus();
  await page.keyboard.press("Enter");
  await expect(panel).toHaveAttribute("data-planning-highlighted", "true");
  await page.clock.fastForward(700);
  await navLink.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#finder-title")).toBeFocused();
  await page.clock.fastForward(501);
  await expect(panel).not.toHaveAttribute("data-planning-highlighted", "true");
});

test("trip preferences update and invalid group sizes receive a clear message", async ({
  page,
}) => {
  await page.goto("/");
  await showAllPreferences(page);
  const count = page.getByLabel("Number of travelers");
  await count.fill("0");
  await expect(page.locator("output")).toContainText("Set your group size");
  await page.getByRole("button", { name: "Create my trip brief" }).click();
  await expect(page.locator("#finder-travelers-error")).toHaveText(
    "Enter a whole number of travelers from 1 to 10,000.",
  );
  await expect(count).toHaveAttribute("aria-invalid", "true");
  await expect(
    page.getByRole("link", { name: "Download your trip brief" }),
  ).toHaveCount(0);
  await count.fill("6");
  await page.getByRole("radio", { name: "10–14 days", exact: false }).check();
  await expect(page.locator("output")).toContainText(
    "6 travelers · 10–14 days",
  );
  await expect(page.locator("#finder-travelers-error")).toHaveCount(0);
  await page.getByRole("button", { name: "Create my trip brief" }).click();
  await expect(
    page.getByRole("link", { name: "Download your trip brief" }),
  ).toBeVisible();
});

test("sticky navigation identifies the visible section", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  // Exercise the mounted planner enhancement before inspecting scroll state.
  await page
    .getByRole("link", { name: "Create your trip brief", exact: true })
    .click();
  await expect(page.locator("#finder-title")).toBeFocused();
  await page.evaluate(() =>
    window.scrollTo({
      top:
        document.querySelector("#featured-packages")!.getBoundingClientRect()
          .top +
        scrollY -
        100,
      behavior: "instant",
    }),
  );
  await openDiscoverShortcuts(page);
  const nav = page.getByRole("navigation", { name: "Primary", exact: true });
  await expect(
    nav.getByRole("link", { name: "Travel Packages" }),
  ).not.toHaveAttribute("aria-current");
  await expect(
    nav.getByRole("link", { name: "Explore Destinations" }),
  ).not.toHaveAttribute("aria-current");
  await expect(page.locator("header")).toHaveAttribute("data-scrolled", "");
  await page.evaluate(() =>
    window.scrollTo({
      top:
        document.querySelector("#trip-finder")!.getBoundingClientRect().top +
        scrollY -
        100,
      behavior: "instant",
    }),
  );
  await expect(nav.getByRole("link", { name: "Find My Trip" })).toHaveAttribute(
    "aria-current",
    "location",
  );
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(page.locator("header")).not.toHaveAttribute("data-scrolled", "");
  await nav.getByRole("link", { name: "Explore Destinations" }).click();
  await expect(page).toHaveURL(/\/destinations$/);
  await openDiscoverShortcuts(page);
  await expect(
    page
      .getByRole("navigation", { name: "Primary", exact: true })
      .getByRole("link", { name: "Explore Destinations" }),
  ).toHaveAttribute("aria-current", "page");
});

test.describe("touch navigation", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("Find My Trip closes the mobile menu and focuses the planner", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open navigation" }).tap();
    const nav = page.getByRole("navigation", { name: "Mobile", exact: true });
    await nav.getByRole("link", { name: "Find My Trip" }).tap();
    await expect(nav).toBeHidden();
    await expect(page.locator("#finder-title")).toBeFocused();
    await expect(page.locator("[data-finder-panel]")).toHaveAttribute(
      "data-planning-highlighted",
      "true",
    );
  });
});

for (const width of [320, 375, 390, 768, 1024, 1440]) {
  test(`homepage reflows at ${width}px with enlarged text`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await showAllPreferences(page);
    await page.locator("[data-home-search] summary").click();
    for (const size of ["100%", "200%"]) {
      await page.evaluate((value) => {
        document.documentElement.style.fontSize = value;
      }, size);
      const reflow = await page.evaluate(() => ({
        fits: document.documentElement.scrollWidth <= window.innerWidth,
        scrollWidth: document.documentElement.scrollWidth,
        overflow: [...document.querySelectorAll("body *")]
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            return (
              rect.width &&
              (rect.right > innerWidth ||
                rect.left < 0 ||
                (element instanceof HTMLElement &&
                  element.scrollWidth > element.clientWidth &&
                  getComputedStyle(element).display !== "inline"))
            );
          })
          .slice(0, 20)
          .map((element) => ({
            tag: element.tagName,
            text: element.textContent?.trim().slice(0, 100),
            classes: element.className,
            parent: element.parentElement?.outerHTML.slice(0, 240),
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth,
          })),
      }));
      expect(
        reflow.fits,
        `${width}px / ${size}, scroll ${reflow.scrollWidth}: ${JSON.stringify(reflow.overflow)}`,
      ).toBe(true);
      const box = await page
        .getByRole("button", { name: "Create my trip brief" })
        .boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
      for (const control of await page
        .locator(
          "[data-home-search] input, [data-home-search] select, [data-home-search] button",
        )
        .all()) {
        const targetHeight = await control.evaluate((element) => {
          const target =
            element instanceof HTMLInputElement && element.type === "checkbox"
              ? element.closest("label")
              : element;
          return target?.getBoundingClientRect().height ?? 0;
        });
        expect(targetHeight).toBeGreaterThanOrEqual(44);
      }
    }
  });
}

test("desktop and mobile homepage meet automated accessibility checks", async ({
  page,
}) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations).toEqual([]);
  }
});

test("capture refined homepage at desktop, tablet and small mobile widths", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const width of [1440, 768, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });
    await page.evaluate(async () => {
      document.querySelectorAll("img").forEach((img) => {
        img.loading = "eager";
      });
      await Promise.all([...document.images].map((img) => img.decode()));
      await document.fonts.ready;
    });
    // Capture the untouched header before section-only shots temporarily hide
    // it. Chromium can retain stale sticky-layer paint after visibility resets.
    await page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
    await page.screenshot({
      path: test
        .info()
        .outputPath(`homepage-turn1/homepage-${width}-viewport.png`),
    });
    await page.screenshot({
      path: test.info().outputPath(`homepage-turn1/homepage-${width}-full.png`),
      fullPage: true,
    });
    await page.locator("main > section:first-child").screenshot({
      path: test.info().outputPath(`homepage-turn1/homepage-${width}-hero.png`),
      style: "header { visibility: hidden; }",
    });
    if (width === 1440) {
      for (const id of [
        "destinations",
        "featured-packages",
        "trip-finder",
        "travel-guides",
        "for-agencies",
      ])
        await page.locator(`#${id}`).screenshot({
          path: test.info().outputPath(`homepage-turn1/${id}.png`),
          style: "header { visibility: hidden; }",
        });
    } else {
      for (const selector of [
        "main > section:first-child",
        "#trip-finder",
        "#travel-guides",
      ])
        await page.locator(selector).screenshot({
          path: test
            .info()
            .outputPath(
              `homepage-turn1/homepage-${width}-${selector.includes("first-child") ? "hero" : selector.slice(1)}.png`,
            ),
          style: "header { visibility: hidden; }",
        });
    }
  }
});
