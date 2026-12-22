import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createPassport, freezeClock, captureV41 } from "./helpers/v41";
import { localKeys } from "../../components/experiences/local-store";
test.beforeEach(async ({ context }) => {
  await context.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
});
test("V4.1 completed multi-district demonstration, entitled collection and duplicate prevention", async ({
  page,
}) => {
  await freezeClock(page);
  await createPassport(page);
  await page.goto("/ui-preview/passport-trip");
  await page
    .getByRole("combobox", { name: "Demonstration trip status", exact: true })
    .selectOption("completed");
  await page.getByLabel("Kaski / Pokhara", { exact: true }).check();
  await page.getByLabel("Tanahun / Bandipur", { exact: true }).check();
  await page
    .getByRole("button", {
      name: "Prepare demo QR preview and manual code",
      exact: true,
    })
    .click();
  const code = await page
    .getByLabel("Manual demonstration code", { exact: true })
    .inputValue();
  expect(code).toMatch(/^DEMO-/);
  await page
    .getByRole("link", {
      name: "Open traveler collection interface",
      exact: true,
    })
    .click();
  await page
    .getByLabel("Demonstration collection code", { exact: true })
    .fill(code);
  await page
    .getByRole("button", { name: "Collect demonstration stamp", exact: true })
    .click();
  await expect(
    page.getByRole("dialog", {
      name: "A new chapter, collected.",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("dialog").locator("[data-district-stamp]"),
  ).toHaveCount(2);
  await page
    .getByRole("button", { name: "Close stamp reveal", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Collect demonstration stamp", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({ hasText: "already collected" }),
  ).toBeVisible();
  const record = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    localKeys.claims,
  );
  expect(record.claims).toHaveLength(1);
  await page.goto("/passport/collection");
  await page
    .getByRole("combobox", { name: "Collection status", exact: true })
    .selectOption("collected");
  await expect(page.locator("[data-district-stamp]")).toHaveCount(2);
  await expect(page.getByRole("main")).toContainText("Verified stamps: 0");
});
for (const scenario of ["expired", "wrong-traveler", "ineligible"])
  test(`V4.1 ${scenario} demonstration cannot collect a stamp`, async ({
    page,
  }) => {
    await freezeClock(page);
    await createPassport(page);
    await page.goto("/ui-preview/passport-trip");
    await page
      .getByRole("combobox", { name: "Demonstration trip status", exact: true })
      .selectOption("completed");
    await page.getByLabel("Kaski / Pokhara", { exact: true }).check();
    await page
      .getByRole("combobox", {
        name: "Development validation scenario",
        exact: true,
      })
      .selectOption(scenario);
    await page
      .getByRole("button", {
        name: "Prepare demo QR preview and manual code",
        exact: true,
      })
      .click();
    const code = await page
      .getByLabel("Manual demonstration code", { exact: true })
      .inputValue();
    await page.goto("/passport/collect");
    await page
      .getByLabel("Demonstration collection code", { exact: true })
      .fill(code);
    await page
      .getByRole("button", { name: "Collect demonstration stamp", exact: true })
      .click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    const record = await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!),
      localKeys.claims,
    );
    expect(record.claims).toHaveLength(0);
    await expect(page.locator("#claim-status")).toContainText(
      scenario === "expired"
        ? "expired"
        : scenario === "wrong-traveler"
          ? "different demonstration traveler"
          : "not eligible",
    );
  });
test("V4.1 unfinished and cancelled scenarios cannot generate collection codes", async ({
  page,
}) => {
  await createPassport(page);
  await page.goto("/ui-preview/passport-trip");
  await page.getByLabel("Kaski / Pokhara", { exact: true }).check();
  for (const status of [
    "upcoming",
    "in-progress",
    "cancelled",
    "verification-pending",
    "disputed",
  ]) {
    await page
      .getByRole("combobox", { name: "Demonstration trip status", exact: true })
      .selectOption(status);
    await expect(
      page.getByRole("button", {
        name: "Prepare demo QR preview and manual code",
        exact: true,
      }),
    ).toBeDisabled();
  }
  await expect(
    page.getByLabel("Manual demonstration code", { exact: true }),
  ).toHaveCount(0);
});
for (const width of [375, 1440])
  test(`V4.1 development workflow, reward boundary and celebration screenshots ${width}`, async ({
    page,
  }, info) => {
    test.setTimeout(180000);
    await freezeClock(page);
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await createPassport(page);
    await page.goto("/ui-preview/passport-trip");
    await captureV41(page, info, `agency-trip-completion-${width}.png`);
    await page
      .getByRole("combobox", { name: "Demonstration trip status", exact: true })
      .selectOption("completed");
    await page.getByLabel("Kaski / Pokhara", { exact: true }).check();
    await page
      .getByRole("button", {
        name: "Prepare demo QR preview and manual code",
        exact: true,
      })
      .click();
    const code = await page
      .getByLabel("Manual demonstration code", { exact: true })
      .inputValue();
    await captureV41(page, info, `qr-collection-preview-${width}.png`);
    await page.goto("/passport/collect");
    await page
      .getByLabel("Demonstration collection code", { exact: true })
      .fill(code);
    await page
      .getByRole("button", { name: "Collect demonstration stamp", exact: true })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await captureV41(page, info, `stamp-unlocked-${width}.png`);
    await page.keyboard.press("Escape");
    await page.goto("/ui-preview/v41");
    for (const gp of [149, 150, 164, 165, 179, 180]) {
      await page
        .getByRole("combobox", { name: "Synthetic milestone GP", exact: true })
        .selectOption(String(gp));
      await expect(
        page.getByRole("region", {
          name: "Three-month mystery reward milestones",
          exact: true,
        }),
      ).toContainText(
        gp < 150
          ? "No seasonal level reached"
          : gp < 165
            ? "Level 1 (highest only)"
            : gp < 180
              ? "Level 2 (highest only)"
              : "Level 3 (highest only)",
      );
    }
    await captureV41(page, info, `three-month-milestones-${width}.png`);
    await page.getByLabel(/I approve replacing only/).check();
    await page
      .getByRole("button", { name: "Daily scenario 3/3", exact: true })
      .click();
    await page
      .getByRole("link", { name: "Open daily result", exact: true })
      .click();
    await expect(
      page.getByRole("dialog", { name: "Congratulations!", exact: true }),
    ).toBeVisible();
    await captureV41(page, info, `perfect-score-celebration-${width}.png`);
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
    await page.keyboard.press("Escape");
    await page.goto("/ui-preview/v41");
    await captureV41(page, info, `anonymous-demo-ranking-${width}.png`);
  });
