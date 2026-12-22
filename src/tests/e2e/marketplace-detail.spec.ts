import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

const base = "/ui-preview/marketplace";
const detail = `${base}/demo-agency-0/demo-mustang-1`;
const output = "test-results/marketplace-turn3a";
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

test("missing detail content has honest fallbacks and no self-only related heading", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto(`${detail}?travelers=4&scenario=detail-missing`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Demonstration Mustang journey 1",
  );
  const main = page.locator("main");
  await expect(
    main.getByText("Photo unavailable", { exact: true }),
  ).toBeVisible();
  await expect(
    main.getByText("Destinations not specified", { exact: true }),
  ).toBeVisible();
  await expect(
    main.getByText("A description has not been provided.", { exact: true }),
  ).toBeVisible();
  await expect(main).toContainText("Agency name not provided");
  await expect(main).toContainText("Departure: Not specified");
  await expect(main).toContainText(
    "A detailed itinerary has not been provided.",
  );
  for (const name of ["Included", "Not included"])
    await expect(
      main
        .getByRole("heading", { name, exact: true })
        .locator("..")
        .getByRole("listitem"),
    ).toHaveText(["Not specified."]);
  await expect(
    page.getByRole("heading", { name: "Other journeys to consider" }),
  ).toHaveCount(0);
  await expect(main.locator("img")).toHaveCount(0);
  await expect(main.locator("form")).toHaveCount(1);
  await expect(main).not.toContainText(/verified agency|book now/i);
  await expect(main).toContainText("Travel dates not specified");
});

test("failed images recover without losing factual photo credits", async ({
  page,
}) => {
  await page.route("**/_next/image?*", (route) => route.abort());
  await page.goto(`${detail}?travelers=4`);
  await expect(
    page.locator("main").getByText("Photo unavailable", { exact: true }),
  ).toBeVisible();
  await expect(page.locator("figcaption")).toContainText(
    "Sergey Pesterev / Wikimedia Commons",
  );
  await expect(page.locator("figcaption")).toContainText("CC BY-SA 4.0");
});

test("self-only alternatives are omitted and eligible alternatives retain the three-result limit", async ({
  page,
}) => {
  await page.goto(`${detail}?travelers=4&scenario=detail-self-only`);
  await expect(
    page.getByRole("heading", { name: "Other journeys to consider" }),
  ).toHaveCount(0);
  await page.goto(`${detail}?travelers=4`);
  const related = page
    .getByRole("heading", { name: "Other journeys to consider" })
    .locator("..");
  await expect(related.getByRole("listitem")).toHaveCount(3);
  await expect(related.getByRole("link", { name: /journey 1 ·/ })).toHaveCount(
    0,
  );
});

test("group prices, qualifications and requested dates stay factual", async ({
  page,
}) => {
  await page.goto(
    `${detail}?travelers=4&startsOn=2026-11-01&endsOn=2026-11-05&season=Autumn`,
  );
  const context = page.getByRole("group", {
    name: "Requested trip preferences",
  });
  await expect(context).toContainText("4 travelers in your group");
  await expect(context).toContainText("Requested departure: 1 Nov 2026");
  await expect(context).toContainText("requested return: 5 Nov 2026");
  await expect(context).toContainText(
    "not confirmed departures or a reservation",
  );
  expect(
    await context
      .locator("time")
      .evaluateAll((elements) =>
        elements.map((element) => element.getAttribute("datetime")),
      ),
  ).toEqual(["2026-11-01", "2026-11-05"]);
  const quote = page.getByRole("complementary", {
    name: "Group price and inquiry",
  });
  await expect(quote).toContainText("Total for your group of 4");
  await expect(quote.getByText("NPR 40,600.00", { exact: true })).toBeVisible();
  await expect(quote).toContainText("Calculated from a per-person base");
  await expect(quote).toContainText(
    "Optional costs are not added to this total",
  );
  await expect(page.locator("main")).toContainText("Departure: Kathmandu");
  await page.goto(
    `${base}/demo-agency-1/demo-mustang-2?travelers=4&scenario=comparison-missing`,
  );
  await expect(quote).toContainText("Calculated from a fixed group base");
  await expect(quote).toContainText("Necessary excluded costs remain unpriced");
  await page.goto(`${detail}?travelers=4&scenario=comparison-missing`);
  await expect(quote).toContainText("Group price not available");
  await expect(quote).not.toContainText(/NPR [\d,]+\.\d{2}/);
  await expect(
    quote.getByRole("heading", { name: "Ask the agency" }),
  ).toBeVisible();
  await expect(quote).toContainText("nothing is sent yet");
});

test("detail projections use the effective policy and reject unpublished or ineligible packages", async ({
  page,
}) => {
  await page.goto(`${detail}?travelers=4&scenario=detail-extended-policy`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Demonstration Mustang journey 1",
  );
  for (const scenario of [
    "detail-strict-policy",
    "detail-draft",
    "detail-paused",
    "detail-archived",
    "detail-inactive-agency",
    "detail-expired-subscription",
    "detail-unapproved",
  ]) {
    const response = await page.goto(
      `${detail}?travelers=4&scenario=${scenario}`,
    );
    expect(response?.status(), scenario).toBe(404);
    await expect(page.locator("main")).not.toContainText(
      "Demonstration Mustang journey 1",
    );
    await expect(page.locator("main")).not.toContainText(
      "Demonstration agency 1",
    );
  }
});

test("search, detail, back and browser history preserve canonical applied preferences and comparison IDs", async ({
  page,
}) => {
  const query =
    "destination=mustang&departure=kathmandu&travelers=4&startsOn=2026-11-01&endsOn=2026-11-05&season=Autumn&interests=trekking,heritage&type=overland&minDays=5&maxDays=7&minBudget=10000.01&maxBudget=90000.99&sort=price&compare=demo-package-1,demo-package-4";
  await page.goto(`${base}?${query}`);
  const card = page
    .getByLabel("Organic package results", { exact: true })
    .getByRole("link", {
      name: "Demonstration Mustang journey 1",
      exact: true,
    });
  await card.click();
  await expect(page).toHaveURL(/\/demo-agency-0\/demo-mustang-1\?/);
  const applied = Object.fromEntries(new URL(page.url()).searchParams);
  expect(applied).toMatchObject({
    destination: "mustang",
    departure: "kathmandu",
    travelers: "4",
    startsOn: "2026-11-01",
    endsOn: "2026-11-05",
    season: "Autumn",
    interests: "trekking,heritage",
    compare: "demo-package-1,demo-package-4",
    minBudget: "10000.01",
    maxBudget: "90000.99",
    sort: "price",
    minDays: "5",
    maxDays: "7",
    type: "overland",
  });
  const back = page.getByRole("link", {
    name: "← Back to your search",
    exact: true,
  });
  const edit = page.getByRole("link", {
    name: "Edit dates or group size",
    exact: true,
  });
  expect(await back.getAttribute("href")).toBe(await edit.getAttribute("href"));
  await back.focus();
  await back.press("Enter");
  await expect(card).toBeVisible();
  expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual(applied);
  await page.goBack();
  await expect(page).toHaveURL(/\/demo-agency-0\/demo-mustang-1\?/);
  await page.goForward();
  await expect(card).toBeVisible();
});

test("native price disclosure and navigation support keyboard focus", async ({
  page,
}) => {
  await page.goto(`${detail}?travelers=4`);
  // Let hydration settle first: focusing before hydration loses the node.
  await page.waitForLoadState("networkidle");
  const quote = page.getByRole("complementary", {
    name: "Group price and inquiry",
  });
  const summary = quote.locator("summary");
  await summary.focus();
  await expect(summary).toBeFocused();
  expect(
    await summary.evaluate((element) => getComputedStyle(element).outlineStyle),
  ).not.toBe("none");
  await summary.press("Enter");
  await expect(quote.locator("details")).toHaveAttribute("open", "");
  await expect(
    page.getByText("Base: NPR 10,000.00 per person.", { exact: true }),
  ).toBeVisible();
  await summary.press("Enter");
  await expect(quote.locator("details")).not.toHaveAttribute("open", "");
  const edit = page.getByRole("link", { name: "Edit dates or group size" });
  await edit.focus();
  await expect(edit).toBeFocused();
  const target = await edit.boundingBox();
  expect(target?.height).toBeGreaterThanOrEqual(44);
});

for (const width of [320, 375, 768, 1440])
  test(`detail content reflows and remains accessible at ${width}px with enlarged text`, async ({
    page,
  }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const scenario of ["detail-long", "detail-missing"]) {
      await page.goto(`${detail}?travelers=4&scenario=${scenario}`, {
        waitUntil: "networkidle",
      });
      if (scenario === "detail-long") {
        await expect(page.locator("main")).toContainText(
          "End of the synthetic description.",
        );
        await expect(page.locator("figure img")).toHaveAttribute(
          "alt",
          /Illustrative Langtang National Park photograph/,
        );
        await expect(page.locator("figure img")).not.toHaveAttribute(
          "style",
          /data:image/,
        );
        await expect(
          page
            .getByRole("heading", { name: "Included", exact: true })
            .locator("..")
            .getByRole("listitem"),
        ).toHaveText(["Demonstration transport inclusion"]);
      }
      for (const fontSize of ["100%", "200%"]) {
        await page.evaluate((value) => {
          document.documentElement.style.fontSize = value;
        }, fontSize);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${scenario} ${width}px ${fontSize}`,
        ).toBe(true);
        const fallback = page
          .locator("main")
          .getByText("Photo unavailable", { exact: true });
        if (scenario === "detail-missing") {
          await expect(fallback).toBeVisible();
          for (const text of [
            fallback,
            page
              .locator("main")
              .getByText("Explore the journey details below", { exact: true }),
          ])
            expect(
              await text.evaluate((element) => {
                const inner = element.getBoundingClientRect();
                const outer =
                  element.parentElement!.parentElement!.getBoundingClientRect();
                return (
                  inner.top >= outer.top &&
                  inner.bottom <= outer.bottom &&
                  inner.left >= outer.left &&
                  inner.right <= outer.right
                );
              }),
              `${width}px ${fontSize}: fallback text must fit inside its visible frame`,
            ).toBe(true);
        }
      }
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "100%";
      });
    }
    await page.goto(
      `${detail}?travelers=4&startsOn=2026-11-01&endsOn=2026-11-05`,
    );
    await mkdir(output, { recursive: true });
    await page.screenshot({
      path: `${output}/detail-${width}.png`,
      fullPage: true,
    });
    await page.screenshot({ path: `${output}/detail-${width}-viewport.png` });
  });

test("detail round trip preserves unsaved drafts and disclosure separately from applied URL state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 900 });
  await page.goto(`${base}?destination=mustang&travelers=4`);
  const disclosure = page.getByRole("button", {
    name: "Filters and dates",
    exact: false,
  });
  await disclosure.click();
  await page.getByLabel("Maximum budget", { exact: true }).fill("90000");
  await page.getByRole("checkbox", { name: "wildlife", exact: true }).check();
  const first = page
    .getByLabel("Organic package results", { exact: true })
    .getByRole("link", {
      name: "Demonstration Mustang journey 1",
      exact: true,
    });
  await first.click();
  await expect(page).toHaveURL(/\/demo-agency-0\/demo-mustang-1\?/);
  await page
    .getByRole("link", { name: "← Back to your search", exact: true })
    .click();
  await expect(first).toBeVisible();
  const expanded = await disclosure.getAttribute("aria-expanded");
  const after = {
    maximumBudget: await page
      .getByLabel("Maximum budget", { exact: true })
      .inputValue(),
    wildlife: await page
      .getByRole("checkbox", { name: "wildlife", exact: true })
      .isChecked(),
    disclosureExpandedOnReturn: expanded,
    applied: Object.fromEntries(new URL(page.url()).searchParams),
  };
  expect(after.applied).toEqual({ destination: "mustang", travelers: "4" });
  expect(after.maximumBudget).toBe("90000");
  expect(after.wildlife).toBe(true);
  expect(after.disclosureExpandedOnReturn).toBe("true");
});
