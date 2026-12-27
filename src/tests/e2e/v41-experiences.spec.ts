import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  freezeClock,
  createPassport,
  playQuestions,
  noOverflow,
  captureV41,
} from "./helpers/v41";
import { localKeys } from "../../components/experiences/local-store";
const errors = new WeakMap<object, string[]>();
test.beforeEach(async ({ context, page }) => {
  const values: string[] = [];
  errors.set(page, values);
  page.on("pageerror", (e) => values.push(e.message));
  await context.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
});
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]));
test("V4.1 personalized passport creation, edit, private sharing and refresh", async ({
  page,
}) => {
  await createPassport(page);
  await expect(page.getByText(/LOCAL-NP-/)).toBeVisible();
  await page
    .getByRole("button", { name: "Share Passport", exact: true })
    .click();
  const summary = page.locator("pre");
  await expect(summary).not.toContainText("Local UAT Traveler");
  await expect(summary).not.toContainText("1990-01-02");
  await expect(summary).not.toContainText("Private Home");
  await expect(summary).not.toContainText("LOCAL-NP-");
  const before = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    localKeys.personal,
  );
  await page.getByRole("link", { name: "Edit Passport", exact: true }).click();
  await page.getByLabel(/^Full name/).fill("Updated UAT Traveler");
  await page
    .getByRole("button", { name: "Save passport details", exact: true })
    .click();
  await page
    .getByRole("link", { name: "View My Passport", exact: true })
    .click();
  await expect(page).toHaveURL(/\/passport$/);
  await expect(
    page.getByRole("heading", { name: "Updated UAT Traveler", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Updated UAT Traveler", exact: true }),
  ).toBeVisible();
  const after = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    localKeys.personal,
  );
  expect(after.profile.id).toBe(before.profile.id);
  expect(after.profile.reference).toBe(before.profile.reference);
  expect(after.profile.createdAt).toBe(before.profile.createdAt);
});
test("V4.1 stamp album covers 77 fixed identities, geographic filters, wishlist and official logo", async ({
  page,
}) => {
  await page.goto("/passport/collection");
  await expect(page.locator("[data-district-stamp]")).toHaveCount(77);
  await page
    .getByRole("combobox", { name: "Geographic collection", exact: true })
    .selectOption("hill");
  await expect(page.locator("[data-district-stamp]")).toHaveCount(40);
  await page
    .getByRole("button", { name: "Clear collection filters", exact: true })
    .click();
  await page
    .getByLabel("Search district stamps", { exact: true })
    .fill("Mustang");
  const stamp = page.locator('[data-district-stamp="mustang"]');
  await expect(stamp).toHaveAttribute("data-stamp-shape", "mountain");
  await expect(stamp.locator("image")).toHaveAttribute(
    "href",
    "/images/ghumnelogo.png",
  );
  await expect(stamp).toHaveCSS("color", "rgb(149, 71, 45)");
  expect(await stamp.textContent()).not.toMatch(/Explorer/);
  await page.getByRole("link", { name: /Mustang.*Gandaki/ }).click();
  await page
    .getByRole("button", { name: "Add to wishlist", exact: true })
    .click();
  await page.goto("/passport/collection");
  await page
    .getByRole("combobox", { name: "Collection status", exact: true })
    .selectOption("wishlist");
  await expect(page.locator('[data-district-stamp="mustang"]')).toBeVisible();
  await expect(page.locator("[data-district-stamp]")).toHaveCount(1);
});
test("V4.1 profiles reject unknown private records without overwriting them", async ({
  page,
}) => {
  await page.goto("/passport/create");
  await page.evaluate(
    (key) =>
      localStorage.setItem(
        key,
        '{"version":1,"profile":{"fullName":"PRIVATE INVALID"}}',
      ),
    localKeys.personal,
  );
  await page.reload();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Stored local data could not be read",
  );
  await expect(page.getByRole("main")).not.toContainText("PRIVATE INVALID");
  expect(
    await page.evaluate((key) => localStorage.getItem(key), localKeys.personal),
  ).toContain("PRIVATE INVALID");
});
for (const correct of [0, 1, 2, 3])
  test(`V4.1 daily ${correct}/3 uses approved scoring and cannot score again on refresh`, async ({
    page,
  }) => {
    await freezeClock(page);
    await playQuestions(page, correct);
    const gp = correct === 3 ? 2 : correct === 2 ? 1 : 0;
    if (correct === 3) {
      const dialog = page.getByRole("dialog", {
        name: "Congratulations!",
        exact: true,
      });
      await expect(dialog).toBeVisible();
      await expect(dialog).toContainText("+2 GP Earned");
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
    } else await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator("#quiz-result")).toBeFocused();
    const before = await page.evaluate(
      (key) => localStorage.getItem(key),
      localKeys.challengeV41,
    );
    await page.reload();
    await expect(page.locator("#quiz-result")).toHaveText(
      `${correct}/3 correct`,
    );
    expect(
      await page.evaluate(
        (key) => localStorage.getItem(key),
        localKeys.challengeV41,
      ),
    ).toBe(before);
    await expect(
      page.getByRole("button", { name: "Begin daily challenge", exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByText(`+${gp} GP earned · local demonstration`, { exact: true }),
    ).toBeVisible();
  });
test("V4.1 deadlines catch background/refresh, reject late answers, practice has no timer or points", async ({
  page,
}) => {
  await freezeClock(page);
  await page.goto("/challenge/play");
  await page
    .getByRole("button", { name: "Begin daily challenge", exact: true })
    .click();
  await expect(
    page
      .getByRole("group", { name: "Answer choices" })
      .getByRole("button")
      .first(),
  ).toBeEnabled();
  await expect(page.getByRole("timer")).toHaveText("5 seconds remaining");
  await page.clock.fastForward(16000);
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange")),
  );
  await expect(page.locator("#quiz-result")).toHaveText("0/3 correct");
  const before = await page.evaluate(
    (key) => localStorage.getItem(key),
    localKeys.challengeV41,
  );
  await page.reload();
  await expect(page.locator("#quiz-result")).toHaveText("0/3 correct");
  await page.goto("/challenge/play?practice=1");
  await page
    .getByRole("button", { name: "Begin practice", exact: true })
    .click();
  await expect(page.getByRole("timer")).toHaveCount(0);
  for (let i = 0; i < 5; i++)
    await page
      .getByRole("group", { name: "Answer choices" })
      .getByRole("button")
      .first()
      .click();
  await expect(
    page.getByText("0 GP · Practice does not award points", { exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      (key) => localStorage.getItem(key),
      localKeys.challengeV41,
    ),
  ).toBe(before);
});
for (const correct of [5, 6, 9, 10])
  test(`V4.1 monthly ${correct}/10, ten-second deadlines, one monthly attempt`, async ({
    page,
  }) => {
    await freezeClock(page);
    await playQuestions(page, correct, "monthly");
    if (correct === 10) {
      await expect(
        page.getByRole("dialog", { name: "Congratulations!", exact: true }),
      ).toContainText("+5 GP Earned");
      await page
        .getByRole("button", { name: "Review my answers", exact: true })
        .click();
    }
    await expect(
      page.getByText(
        `+${Math.max(0, correct - 5)} GP earned · local demonstration`,
        { exact: true },
      ),
    ).toBeVisible();
    const before = await page.evaluate(
      (key) => localStorage.getItem(key),
      localKeys.challengeV41,
    );
    await page.reload();
    await expect(page.locator("#quiz-result")).toHaveText(
      `${correct}/10 correct`,
    );
    expect(
      await page.evaluate(
        (key) => localStorage.getItem(key),
        localKeys.challengeV41,
      ),
    ).toBe(before);
    await expect(
      page.getByRole("button", {
        name: "Begin monthly challenge",
        exact: true,
      }),
    ).toHaveCount(0);
  });
test("V4.1 previous five-question local records are preserved and never rescored", async ({
  page,
}) => {
  await freezeClock(page);
  await page.goto("/challenge");
  await page.evaluate(
    (key) =>
      localStorage.setItem(
        key,
        '{"version":1,"attempts":[],"preservation":"EARLIER V4 RECORD"}',
      ),
    localKeys.challenge,
  );
  await playQuestions(page, 3);
  await page.keyboard.press("Escape");
  expect(
    await page.evaluate(
      (key) => localStorage.getItem(key),
      localKeys.challenge,
    ),
  ).toContain("EARLIER V4 RECORD");
  const current = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    localKeys.challengeV41,
  );
  expect(current.version).toBe(2);
  expect(current.attempts[0].answers).toHaveLength(3);
});
test("V4.1 rapid submissions do not skip questions", async ({ page }) => {
  await freezeClock(page);
  await page.goto("/challenge/play");
  await page
    .getByRole("button", { name: "Begin daily challenge", exact: true })
    .click();
  await expect(
    page
      .getByRole("group", { name: "Answer choices" })
      .getByRole("button")
      .first(),
  ).toBeEnabled();
  await page
    .getByRole("group", { name: "Answer choices" })
    .getByRole("button")
    .first()
    .evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
  await expect(
    page.getByText("Question 2 of 3", { exact: true }),
  ).toBeVisible();
  const record = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    localKeys.challengeV41,
  );
  expect(record.attempts).toHaveLength(1);
  expect(record.attempts[0].answers).toHaveLength(1);
  await expect(page.locator("#question-heading")).toBeFocused();
});
test("V4.1 public rankings are honest empty states and reveal no participant identity", async ({
  page,
}) => {
  await page.goto("/challenge/leaderboard");
  await expect(
    page.getByRole("heading", {
      name: "Rankings are not connected yet.",
      exact: true,
    }),
  ).toBeVisible();
  await page.getByRole("radio", { name: "Current month", exact: true }).check();
  await expect(page.getByRole("main")).not.toContainText(
    /Nepal Wanderer|Mountain Soul|Road Tripper|Rank 01/,
  );
  await expect(page.getByText(/Own rank: unavailable/)).toBeVisible();
});
for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920])
  test(`V4.1 responsive public experiences and 200% text at ${width}`, async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 1000 });
    for (const route of [
      "/passport",
      "/passport/create",
      "/passport/collection?unused=ignored",
      "/passport/collection/kavrepalanchok",
      "/passport/collect",
      "/challenge",
      "/challenge/monthly",
      "/challenge/rewards",
      "/challenge/leaderboard",
    ]) {
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await noOverflow(page);
      await page.evaluate(
        () => (document.documentElement.style.fontSize = "200%"),
      );
      await noOverflow(page);
    }
  });
for (const width of [375, 1440])
  test(`V4.1 public screenshots, stamp geometry, reduced motion and accessibility at ${width}`, async ({
    page,
  }, info) => {
    test.setTimeout(180000);
    await freezeClock(page);
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/passport");
    await captureV41(page, info, `passport-introduction-${width}.png`);
    await page.goto("/passport/create");
    await captureV41(page, info, `passport-registration-${width}.png`);
    await createPassport(page);
    await captureV41(page, info, `personalized-passport-${width}.png`);
    for (const id of ["mustang", "ilam", "rupandehi"]) {
      await page.goto(`/passport/collection/${id}`);
      await captureV41(page, info, `stamp-${id}-${width}.png`);
      const stamp = page.locator(`[data-district-stamp="${id}"]`);
      await stamp.screenshot({
        path: info.outputPath(`stamp-isolated-${id}-${width}.png`),
        omitBackground: true,
      });
      const boxes = await stamp.locator("text").evaluateAll((nodes) =>
        nodes
          .map((n) => (n as SVGGraphicsElement).getBBox())
          .map((b) => ({
            x: b.x,
            y: b.y,
            right: b.x + b.width,
            bottom: b.y + b.height,
          })),
      );
      expect(
        boxes.every(
          (b) => b.x >= 0 && b.y >= 0 && b.right <= 420 && b.bottom <= 320,
        ),
      ).toBe(true);
    }
    for (const [name, path] of [
      ["stamp-collection", "/passport/collection"],
      ["stamp-detail", "/passport/collection/kaski"],
      ["daily-challenge", "/challenge"],
      ["monthly-grand-challenge", "/challenge/monthly"],
      ["gp-dashboard", "/challenge/rewards"],
      ["anonymous-leaderboard", "/challenge/leaderboard"],
    ]) {
      await page.goto(path!);
      await captureV41(page, info, `${name}-${width}.png`);
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
    }
    await page.goto("/challenge/play");
    await page
      .getByRole("button", { name: "Begin daily challenge", exact: true })
      .click();
    await captureV41(page, info, `daily-active-${width}.png`);
    await page.goto("/challenge/play?practice=1");
    await page
      .getByRole("button", { name: "Begin practice", exact: true })
      .click();
    for (let i = 0; i < 5; i++)
      await page
        .getByRole("group", { name: "Answer choices" })
        .getByRole("button")
        .first()
        .click();
    await page.goto("/challenge/play");
    await page.clock.fastForward(16000);
    await expect(page.locator("#quiz-result")).toBeVisible();
    await page.goto("/account");
    await expect(
      page.getByRole("region", {
        name: "Your four ways to travel.",
        exact: true,
      }),
    ).toBeVisible();
    await captureV41(page, info, `traveler-dashboard-${width}.png`);
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze()
      ).violations,
    ).toEqual([]);
  });
