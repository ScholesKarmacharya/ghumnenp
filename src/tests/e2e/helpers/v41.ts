import { expect, type Page, type TestInfo } from "@playwright/test";
import {
  questionSets,
  dailySet,
  monthlyQuestions,
} from "../../../features/experiences/quiz-bank";
export const v41Day = "2026-12-21",
  v41Time = new Date("2026-12-21T06:00:00Z");
export async function freezeClock(page: Page) {
  await page.clock.install({ time: v41Time });
}
export async function createPassport(page: Page) {
  await page.goto("/passport/create");
  await page.getByLabel(/^Full name/).fill("Local UAT Traveler");
  await page.getByLabel(/^Date of birth/).fill("1990-01-02");
  await page.getByLabel(/^Home district/).fill("Private Home");
  await page.getByLabel(/^Travel personality/).selectOption("Nature lover");
  await page
    .getByRole("button", { name: "Create My Passport", exact: true })
    .click();
  await expect(
    page.getByRole("status").filter({
      hasText: "Your recreational passport is ready on this device",
    }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "View My Passport", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Local UAT Traveler", exact: true }),
  ).toBeVisible();
}
export async function playQuestions(
  page: Page,
  correct: number,
  kind: "daily" | "monthly" = "daily",
) {
  await page.goto(kind === "daily" ? "/challenge/play" : "/challenge/monthly");
  await page
    .getByRole("button", {
      name:
        kind === "daily" ? "Begin daily challenge" : "Begin monthly challenge",
      exact: true,
    })
    .click();
  const questions =
    kind === "daily"
      ? questionSets[dailySet(v41Day)]!
      : monthlyQuestions(v41Day.slice(0, 7));
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i]!;
    await expect(page.locator("#question-heading")).toHaveText(q.prompt);
    await page
      .getByRole("button", {
        name: q.options[i < correct ? q.answer : (q.answer + 1) % 4],
        exact: true,
      })
      .click();
  }
  await expect(page.locator("#quiz-result")).toHaveText(
    `${correct}/${questions.length} correct`,
  );
}
export async function noOverflow(page: Page) {
  await waitV41Ready(page);
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
}
async function waitV41Ready(page: Page) {
  // Wait for the actual local-store and date snapshot, never capture the SSR
  // fallback as evidence of a personalized or current-calendar experience.
  await expect(
    page.getByRole("status").filter({
      hasText:
        /Loading this device's records|Preparing your private passport form|Preparing Nepal dates and local points/,
    }),
  ).toHaveCount(0);
  await expect(
    page.getByText("Preparing your passport…", { exact: true }),
  ).toHaveCount(0);
  await expect(
    page.getByText("Checking your account", { exact: true }),
  ).toHaveCount(0);
  await expect(page.getByRole("main")).not.toContainText("1970-");
}
export async function captureV41(page: Page, info: TestInfo, name: string) {
  await waitV41Ready(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
  );
  await page.locator("img").evaluateAll(async (images) => {
    await Promise.all(
      images.map(async (image) => {
        if (image instanceof HTMLImageElement) {
          image.loading = "eager";
          try {
            await image.decode();
          } catch {
            /* Missing-image fallbacks remain testable separately. */
          }
        }
      }),
    );
  });
  await page.screenshot({ path: info.outputPath(name), fullPage: true });
}
