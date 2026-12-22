import { test, expect, type Page, type TestInfo } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { selectV42 } from "../../features/experiences/quiz-selection-v42";
import {
  beginV42,
  answerV42,
  emptyV42,
} from "../../features/experiences/challenge-v42";
import { expectReducedMotionSettled } from "./helpers/reduced-motion";
const day = "2027-01-01";
test.beforeEach(async ({ page, context }) => {
  await context.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.clock.setFixedTime(new Date(day + "T06:00:01Z"));
});
async function ready(page: Page) {
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "Preparing Nepal dates and local points" }),
  ).toHaveCount(0);
}
async function noOverflow(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
}
async function capture(page: Page, info: TestInfo, name: string) {
  await noOverflow(page);
  const before = await page.evaluate(() => ({ x: scrollX, y: scrollY }));
  if (name.endsWith("-quiz"))
    await page.screenshot({
      path: info.outputPath(name + "-before-viewport.png"),
      fullPage: false,
    });
  let captured: { x: number; y: number } | undefined;
  try {
    await page.screenshot({
      path: info.outputPath(name + ".png"),
      fullPage: true,
    });
    captured = await page.evaluate(() => ({ x: scrollX, y: scrollY }));
  } finally {
    // Chromium full-page capture can change the viewport's scroll offset.
    // Restore the measured pre-capture view, never scroll an answer into view
    // to satisfy the bounds assertion. The UI is checked before and after.
    if (!page.isClosed())
      await page.evaluate(
        ({ x, y }) => scrollTo({ left: x, top: y, behavior: "instant" }),
        before,
      );
  }
  expect(await page.evaluate(() => ({ x: scrollX, y: scrollY }))).toEqual(before);
  if (name.endsWith("-quiz"))
    await info.attach(name + "-capture-scroll", {
      body: JSON.stringify({
        before,
        captured,
        after: await page.evaluate(() => ({ x: scrollX, y: scrollY })),
      }),
      contentType: "application/json",
    });
  if (name.endsWith("-quiz"))
    await page.screenshot({
      path: info.outputPath(name + "-viewport.png"),
      fullPage: false,
    });
}
async function choicesInView(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await test.info().attach("quiz-viewport-geometry", {
    body: JSON.stringify(
      await page.evaluate(() => {
        const rect = (element: Element | null) =>
          element?.getBoundingClientRect().toJSON();
        return {
          scrollY,
          height: innerHeight,
          header: rect(document.querySelector("[data-site-header]")),
          panel: rect(
            document.querySelector('[aria-label="Challenge question"]'),
          ),
          dock: rect(document.querySelector("[data-mobile-dock]")),
          choices: Array.from(
            document.querySelectorAll('[aria-label="Answer choices"] button'),
            (button) => ({ text: button.textContent, ...rect(button) }),
          ),
        };
      }),
      null,
      2,
    ),
    contentType: "application/json",
  });
  await expect
    .poll(() =>
      page
        .getByRole("group", { name: "Answer choices" })
        .getByRole("button")
        .evaluateAll((buttons) => {
          const dock =
              document.querySelector<HTMLElement>("[data-mobile-dock]"),
            header = document.querySelector<HTMLElement>("[data-site-header]");
          const bottom =
            dock && !dock.hidden && getComputedStyle(dock).display !== "none"
              ? Math.min(innerHeight, dock.getBoundingClientRect().top)
              : innerHeight;
          const top = header?.getBoundingClientRect().bottom ?? 0;
          return (
            buttons.length > 0 &&
            buttons.every((b) => {
              const rect = b.getBoundingClientRect();
              return rect.top >= top - 1 && rect.bottom <= bottom + 1;
            })
          );
        }),
    )
    .toBe(true);
}
async function play(page: Page, kind: "daily" | "monthly", n: number) {
  await page.goto(kind === "daily" ? "/challenge/play" : "/challenge/monthly");
  await page
    .getByRole("button", { name: `Begin ${kind} challenge`, exact: true })
    .click();
  const questions = selectV42(day, kind);
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i]!;
    await expect(page.locator("#question-heading")).toHaveText(q.prompt);
    await page
      .getByRole("button", {
        name: q.options[i < n ? q.answer : (q.answer + 1) % q.options.length],
        exact: true,
      })
      .click();
  }
  await expect(page.locator("#quiz-result")).toHaveText(
    `${n}/${questions.length} correct`,
  );
}
for (const width of [320, 375, 768, 1440])
  test(`V42 complete daily/monthly, rewards, ranking, review and a11y ${width}`, async ({
    page,
  }, info) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 900 });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/challenge");
    await ready(page);
    await expect(
      page.getByRole("heading", {
        name: "Five questions. A little more Nepal.",
      }),
    ).toBeVisible();
    await capture(page, info, "dashboard");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.goto("/challenge/play");
    await page
      .getByRole("button", { name: "Begin daily challenge", exact: true })
      .click();
    await expect(page.locator("#question-heading")).toHaveText(
      selectV42(day, "daily")[0]!.prompt,
    );
    await choicesInView(page);
    await capture(page, info, "daily-quiz");
    await choicesInView(page);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    for (const q of selectV42(day, "daily"))
      await page
        .getByRole("button", { name: q.options[q.answer], exact: true })
        .click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    await expect(sheet).toContainText("5/5 · +3 GP");
    await expectReducedMotionSettled(page);
    await capture(page, info, "daily-perfect");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await sheet.getByRole("button", { name: "Continue", exact: true }).click();
    await expect(page.locator("#quiz-result")).toHaveText("5/5 correct");
    await capture(page, info, "review");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.goto("/challenge/monthly");
    await page
      .getByRole("button", { name: "Begin monthly challenge", exact: true })
      .click();
    await expect(
      page.getByRole("img", {
        name: "Small boats on a Nepal lake, with wooded hills beyond",
      }),
    ).toBeVisible();
    await choicesInView(page);
    await capture(page, info, "monthly-quiz");
    await choicesInView(page);
    for (const q of selectV42(day, "monthly")) {
      await expect(page.locator("#question-heading")).toHaveText(q.prompt);
      await page
        .getByRole("button", { name: q.options[q.answer], exact: true })
        .click();
    }
    await expect(sheet).toBeVisible();
    await expect(sheet).toContainText("10/10 · +5 GP");
    await capture(page, info, "monthly-perfect");
    await sheet.getByRole("button", { name: "Continue", exact: true }).click();
    await page.goto("/challenge/rewards");
    await ready(page);
    await expect(
      page.getByRole("heading", { name: "8 local GP", exact: true }),
    ).toBeVisible();
    await capture(page, info, "rewards");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.goto("/challenge/leaderboard");
    await ready(page);
    await expect(
      page.getByText("Your position: unavailable", { exact: true }),
    ).toBeVisible();
    await page
      .getByRole("button", { name: "Monthly rankings", exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "Monthly rankings", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
    await capture(page, info, "rankings");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    expect(errors).toEqual([]);
  });
test("V42 deadline timeout catches up across refresh without a second attempt", async ({
  page,
}) => {
  await page.goto("/challenge/play");
  await page
    .getByRole("button", { name: "Begin daily challenge", exact: true })
    .click();
  await page.clock.setFixedTime(new Date(day + "T06:00:06Z"));
  await expect(page.locator("#question-heading")).toHaveText(
    selectV42(day, "daily")[1]!.prompt,
  );
  await expect(
    page.getByRole("status").filter({ hasText: "Time expired" }),
  ).toBeVisible();
  await page.reload();
  await page.clock.setFixedTime(new Date(day + "T06:00:26Z"));
  await expect(page.locator("#quiz-result")).toHaveText("0/5 correct");
  await page.reload();
  await expect(page.locator("#quiz-result")).toHaveText("0/5 correct");
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("ghumne.challenge.v42")!),
  );
  expect(data.attempts).toHaveLength(1);
  expect(data.attempts[0].answers).toEqual([null, null, null, null, null]);
});
test("V42 keyboard choices, focus and no duplicate rapid submission", async ({
  page,
}) => {
  await page.goto("/challenge/play");
  const begin = page.getByRole("button", {
    name: "Begin daily challenge",
    exact: true,
  });
  await begin.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#question-heading")).toBeFocused();
  const q = selectV42(day, "daily")[0]!;
  const answer = page.getByRole("button", {
    name: q.options[q.answer],
    exact: true,
  });
  await answer.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#question-heading")).toHaveText(
    selectV42(day, "daily")[1]!.prompt,
  );
  await expect(page.locator("#question-heading")).toBeFocused();
  await page.evaluate(() => {
    const q = document.querySelector("#question-heading")?.parentElement;
    const b = q?.querySelector("button");
    b?.click();
    b?.click();
  });
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("ghumne.challenge.v42")!),
  );
  expect(data.attempts[0].answers.length).toBeLessThanOrEqual(2);
});
test("V42 unlimited untimed practice is separate from scoring and never writes points", async ({
  page,
}) => {
  await page.goto("/challenge/play?practice=1");
  await page
    .getByRole("button", { name: "Begin practice", exact: true })
    .click();
  await page.clock.setFixedTime(new Date(day + "T06:02:01Z"));
  await expect(page.locator("#question-heading")).toHaveText(
    selectV42(day, "daily")[0]!.prompt,
  );
  for (const q of selectV42(day, "daily"))
    await page
      .getByRole("button", { name: q.options[q.answer], exact: true })
      .click();
  await expect(page.locator("#quiz-result")).toHaveText("5/5 correct");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  expect(
    await page.evaluate(() => localStorage.getItem("ghumne.challenge.v42")),
  ).toBeNull();
  await page
    .getByRole("button", { name: "Practice again", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Begin practice", exact: true }),
  ).toBeVisible();
});
test("V42 monthly image failures switch to a ready text clue before starting", async ({
  page,
}) => {
  await page.route("**/images/discovery/pokhara.webp", (r) => r.abort());
  await page.goto("/challenge/monthly");
  await expect(
    page
      .getByRole("status")
      .filter({ hasText: "A text clue is ready before the timer starts" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Begin monthly challenge", exact: true })
    .click();
  await expect(page.getByText(/Text clue: this lake/)).toBeVisible();
  await expect(page.getByRole("timer")).toHaveText("10s");
});
test("V42 non-perfect score is positive, without perfect celebration", async ({
  page,
}) => {
  await play(page, "daily", 4);
  await expect(
    page.getByText("Excellent work!", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("2 GP earned", { exact: true })).toBeVisible();
  await expect(page.getByRole("dialog")).not.toBeVisible();
});
for (const width of [320, 375, 768, 1440])
  test(`V42 enlarged text 200 percent, gallery fallback, answer targets ${width}`, async ({
    page,
  }, info) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.route("**/images/discovery/pokhara.webp", (r) => r.abort());
    await page.goto("/challenge/monthly");
    await page
      .getByRole("button", { name: "Begin monthly challenge", exact: true })
      .click();
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    await expect(page.getByText(/Text clue:/)).toBeVisible();
    await noOverflow(page);
    expect(
      await page
        .getByRole("main")
        .getByRole("button")
        .evaluateAll((buttons) =>
          buttons.every((b) => b.getBoundingClientRect().height >= 44),
        ),
    ).toBe(true);
    await capture(page, info, "quiz-200percent");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    const questions = selectV42(day, "monthly");
    for (let i = 0; i < 3; i++)
      await page
        .getByRole("button", {
          name: questions[i]!.options[questions[i]!.answer],
          exact: true,
        })
        .click();
    await expect(
      page.getByRole("img", { name: /Coordinate diagram:/ }),
    ).toBeVisible();
    await noOverflow(page);
    await capture(page, info, "map-200percent");
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    for (let i = 3; i < 5; i++)
      await page
        .getByRole("button", {
          name: questions[i]!.options[questions[i]!.answer],
          exact: true,
        })
        .click();
    await expect(
      page.getByRole("group", { name: "Answer choices" }).getByRole("button"),
    ).toHaveCount(2);
    await noOverflow(page);
  });
test("V42 month/season reset and history retain exact completed award", async ({
  page,
}) => {
  await play(page, "daily", 3);
  await page.clock.setFixedTime(new Date("2027-01-02T00:00:00Z"));
  await page.goto("/challenge");
  await ready(page);
  await expect(
    page.getByRole("link", { name: "Play today’s challenge", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("3/5 · 1 GP", { exact: true })).toBeVisible();
});
test("V42 malformed storage fails closed and does not overwrite it", async ({
  page,
}) => {
  await page.goto("/challenge");
  await page.evaluate(() =>
    localStorage.setItem("ghumne.challenge.v42", "not-json"),
  );
  await page.reload();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "has not been overwritten",
  );
  await page.goto("/challenge/play");
  await expect(
    page.getByRole("button", { name: "Begin daily challenge", exact: true }),
  ).toBeDisabled();
  expect(
    await page.evaluate(() => localStorage.getItem("ghumne.challenge.v42")),
  ).toBe("not-json");
});
test("V42 records are pinned, retained and reset leaves all older keys untouched", async ({
  page,
}) => {
  await page.goto("/challenge");
  const other = {
    "ghumne.passport.v1": "keep-passport",
    "ghumne.challenge.v41": '{"version":2,"attempts":[]}',
    "ghumne.challenge.v1": "keep-old",
  };
  await page.evaluate(
    (v) => Object.entries(v).forEach(([k, v]) => localStorage.setItem(k, v)),
    other,
  );
  await play(page, "daily", 5);
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Continue" })
    .click();
  await page.goto("/challenge");
  await page.getByText("Device data controls", { exact: true }).click();
  await page
    .getByRole("button", { name: "Review local reset", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm local reset", exact: true })
    .click();
  for (const [key, value] of Object.entries(other))
    expect(await page.evaluate((k) => localStorage.getItem(k), key)).toBe(
      value,
    );
});
test("V42 same-origin tabs serialize duplicate eligible starts", async ({
  page,
  context,
}) => {
  await page.goto("/challenge/play");
  const second = await context.newPage();
  await second.clock.setFixedTime(new Date(day + "T06:00:01Z"));
  await second.goto("/challenge/play");
  for (const p of [page, second])
    await expect(
      p.getByRole("button", { name: "Begin daily challenge", exact: true }),
    ).toBeEnabled();
  await page.evaluate(() => {
    const w = window as unknown as { release?: () => void; locked?: boolean };
    void navigator.locks.request(
      "ghumne.challenge.v42",
      () =>
        new Promise<void>((resolve) => {
          w.release = resolve;
          w.locked = true;
        }),
    );
  });
  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { locked?: boolean }).locked),
    )
    .toBe(true);
  await Promise.all([
    page
      .getByRole("button", { name: "Begin daily challenge", exact: true })
      .click(),
    second
      .getByRole("button", { name: "Begin daily challenge", exact: true })
      .click(),
  ]);
  await page.evaluate(() =>
    (window as unknown as { release: () => void }).release(),
  );
  await expect(page.locator("#question-heading")).toBeVisible();
  await expect(second.locator("#question-heading")).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("ghumne.challenge.v42")!).attempts
          .length,
    ),
  ).toBe(1);
  await second.close();
});
test("V42 local reward threshold is highest-only, never a redemption control", async ({
  page,
}) => {
  await page.goto("/challenge");
  let c = emptyV42;
  for (let i = 0; i < 90; i++) {
    const d = new Date(Date.parse(day + "T00:00:00Z") + i * 86400000)
        .toISOString()
        .slice(0, 10),
      time = Date.parse(d + "T06:00:00Z"),
      id = `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
    c = beginV42(c, d, time, id);
    let a = c.attempts.at(-1)!;
    const qs = selectV42(d, "daily");
    for (let j = 0; j < 5; j++) a = answerV42(a, j, qs[j]!.answer, time + j);
    c = { ...c, attempts: [...c.attempts.slice(0, -1), a] };
  }
  await page.evaluate(
    (data) =>
      localStorage.setItem("ghumne.challenge.v42", JSON.stringify(data)),
    c,
  );
  await page.goto("/challenge/rewards");
  await expect(
    page.getByRole("heading", { name: "270 local GP", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Highest local threshold reached", { exact: true }),
  ).toHaveCount(1);
  await expect(
    page.getByRole("button", { name: /redeem|claim reward/i }),
  ).toHaveCount(0);
});
