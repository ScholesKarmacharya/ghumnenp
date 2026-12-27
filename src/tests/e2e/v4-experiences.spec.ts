import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  questionSets,
  dailySet,
  monthlyQuestions,
} from "../../features/experiences/quiz-bank";
import { localKeys } from "../../components/experiences/local-store";
import { browserProxy } from "../../../scripts/lib/loopback-proxy-policy";
import { fileURLToPath } from "node:url";
const day = "2026-12-20";
const fixed = new Date("2026-12-20T06:00:00Z");
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ context, page }) => {
  const list: string[] = [];
  errors.set(page, list);
  page.on("pageerror", (e) => list.push(e.message));
  await context.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]));
async function noOverflow(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await expect(
    page.getByRole("status").filter({ hasText: /Loading this device/ }),
  ).toHaveCount(0);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > innerWidth + 1,
  );
  if (overflow)
    await test.info().attach("overflow-geometry", {
      body: JSON.stringify(
        {
          path: new URL(page.url()).pathname,
          nodes: await page.locator("body *").evaluateAll((nodes) =>
            nodes.flatMap((n) => {
              const box = n.getBoundingClientRect();
              return box.right > innerWidth + 1
                ? [
                    {
                      tag: n.tagName,
                      class: n.className,
                      x: box.x,
                      right: box.right,
                    },
                  ]
                : [];
            }),
          ),
        },
        null,
        2,
      ),
      contentType: "application/json",
    });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
}
async function memory(page: Page) {
  await page.goto("/passport/memories/new");
  await page.getByLabel("Destination", { exact: true }).fill("Pokhara");
  await page.getByLabel("District", { exact: true }).selectOption("kaski");
  await page.getByLabel("Visit date", { exact: true }).fill("2020-01-02");
  await page
    .getByLabel("Trip title", { exact: true })
    .fill("My local lake memory");
  await page
    .getByLabel("Personal notes", { exact: true })
    .fill("A private note for my future self.");
  await page
    .getByRole("button", { name: "Save memory on this device", exact: true })
    .click();
  await expect(
    page.getByText("Memory saved privately on this device.", { exact: true }),
  ).toBeVisible();
}
async function group(page: Page) {
  await page.goto("/together/create");
  await page
    .getByLabel("Trip title", { exact: true })
    .fill("My private Pokhara plan");
  await page.getByLabel("Destination", { exact: true }).fill("Pokhara");
  await page.getByLabel("District", { exact: true }).selectOption("kaski");
  await page.getByLabel("Departure city", { exact: true }).fill("Kathmandu");
  await page
    .getByLabel("Preferred start date", { exact: true })
    .fill("2030-01-02");
  await page
    .getByRole("button", { name: "Continue to group preferences", exact: true })
    .click();
  await page
    .getByLabel("Estimated budget per traveler (NPR)", { exact: true })
    .fill("10000");
  await page
    .getByLabel("Maximum proposed group size", { exact: true })
    .fill("4");
  await page.getByLabel("Nature", { exact: true }).check();
  await page
    .getByLabel("Short description", { exact: true })
    .fill("A private lakeside plan with no real group publication.");
  await page.getByLabel(/I understand future community/).check();
  await page
    .getByRole("button", { name: "Review private draft", exact: true })
    .click();
  await expect(
    page.getByText("Review, then save privately", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Save private trip draft", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Open your trip draft", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "My private Pokhara plan", exact: true }),
  ).toBeVisible();
  return new URL(page.url()).pathname;
}
test("V4 four experiences preserve Discover tools and honest Production boundaries", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Primary", exact: true });
  for (const label of ["Discover", "Passport", "Challenge", "Together"])
    await expect(
      nav.getByRole("link", { name: label, exact: true }),
    ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Your next story starts in Nepal.",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator("#core-experiences-title")).toBeVisible();
  await nav.getByRole("link", { name: "Discover", exact: true }).click();
  await expect(page).toHaveURL(/\/discover$/);
  await expect(
    page.getByRole("heading", {
      name: "Find your next adventure.",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Explore package discovery", exact: true })
    .click();
  await expect(page.getByRole("main")).toContainText(
    /not.*available|not.*connected|unavailable/i,
  );
  await expect(page.locator("[data-package-card]")).toHaveCount(0);
  await page.goto("/packages/compare");
  await expect(page.getByRole("main")).toContainText(
    /unavailable|not.*available/i,
  );
});
test("V4 Passport memory CRUD, earned progress, wishlist and privacy are connected", async ({
  page,
}) => {
  await memory(page);
  await page
    .getByRole("link", { name: "View your Passport", exact: true })
    .click();
  await expect(
    page.getByText("1 of 77 districts", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "My local lake memory", exact: true }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Edit memory", exact: true }).click();
  await page
    .getByLabel("Trip title", { exact: true })
    .fill("Updated local lake memory");
  await page
    .getByRole("button", { name: "Save memory changes", exact: true })
    .click();
  await page.goto("/passport/districts/kaski");
  await expect(
    page.getByRole("heading", {
      name: "Updated local lake memory",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Clear manual status", exact: true })
    .click();
  await expect(
    page.getByText("Visited · self-recorded", { exact: true }).first(),
  ).toBeVisible();
  await page.goto("/passport/achievements");
  await expect(
    page.getByText("Earned · self-recorded", { exact: true }),
  ).toHaveCount(1);
  await page.goto("/passport/districts/mugu");
  await page
    .getByRole("button", { name: "Add to wishlist", exact: true })
    .click();
  await expect(
    page.getByText("On your wishlist", { exact: true }),
  ).toBeVisible();
  await page.goto("/passport");
  await page
    .getByRole("button", { name: "Share selected summary", exact: true })
    .click();
  const preview = page.locator("pre");
  await expect(preview).toContainText("Updated local lake memory");
  await expect(preview).not.toContainText("private note");
  await expect(preview).not.toContainText("2020-01-02");
  await page
    .getByRole("button", {
      name: "Remove memory Updated local lake memory",
      exact: true,
    })
    .click();
  await page
    .getByRole("button", { name: "Confirm removal", exact: true })
    .click();
  await expect(
    page.getByText("0 of 77 districts", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "Updated local lake memory",
      exact: true,
    }),
  ).toHaveCount(0);
});
test("V4 directory exposes all 77, accurate province filters and empty recovery", async ({
  page,
}) => {
  await page.goto("/passport/districts");
  await expect(
    page.getByText("77 of 77 districts shown", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Province", { exact: true }).selectOption("karnali");
  await expect(
    page.getByText("10 of 77 districts shown", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Search districts", { exact: true }).fill("zzzz");
  await expect(page.getByText(/No district matches/)).toBeVisible();
  await page
    .getByRole("button", { name: "Clear district filters", exact: true })
    .click();
  await page
    .getByLabel("Search districts", { exact: true })
    .fill("Nawalparasi East");
  await expect(page.getByRole("link", { name: /Nawalpur/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Parasi Lumbini/ })).toHaveCount(
    0,
  );
});
for (const count of [3, 2, 1, 0])
  test(`V4 daily challenge ${count} correct is idempotent across refresh`, async ({
    page,
  }) => {
    await page.clock.install({ time: fixed });
    await page.goto("/challenge/play");
    await page
      .getByRole("button", { name: "Begin daily challenge", exact: true })
      .click();
    const set = questionSets[dailySet(day)]!;
    for (let i = 0; i < 3; i++) {
      const q = set[i]!;
      await expect(
        page.getByRole("heading", { name: q.prompt, exact: true }),
      ).toBeVisible();
      await page
        .getByRole("button", {
          name: new RegExp(
            q.options[i < count ? q.answer : (q.answer + 1) % 4]!.replace(
              /[.*+?^${}()|[\]\\]/g,
              "\\$&",
            ),
          ),
        })
        .click();
    }
    await expect(
      page.getByRole("heading", {
        name: `${count}/3 correct`,
        exact: true,
      }),
    ).toBeVisible();
    if (count === 3)
      await page
        .getByRole("button", { name: "Review my answers", exact: true })
        .click();
    await expect(page.locator("#quiz-result")).toBeFocused();
    const before = await page.evaluate(
      (key) => localStorage.getItem(key),
      localKeys.challengeV41,
    );
    await page.reload();
    await expect(
      page.getByRole("heading", {
        name: `${count}/3 correct`,
        exact: true,
      }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        (key) => localStorage.getItem(key),
        localKeys.challengeV41,
      ),
    ).toBe(before);
    await page.goto("/challenge/rewards");
    const points = count === 3 ? 2 : count === 2 ? 1 : 0;
    await expect(page.getByText(`${points} GP`, { exact: true })).toHaveCount(
      1,
    );
    await expect(page.getByRole("button", { name: /redeem/i })).toHaveCount(0);
    await expect(
      page.getByText("Sample participant A · 3 GP", { exact: true }),
    ).toHaveCount(0);
  });
test("V4 absolute timers catch up after refresh; untimed practice awards no GP", async ({
  page,
}) => {
  await page.clock.install({ time: fixed });
  await page.goto("/challenge/play");
  await page
    .getByRole("button", { name: "Begin daily challenge", exact: true })
    .click();
  await page.clock.runFor(16000);
  await expect(
    page.getByRole("heading", {
      name: "0/3 correct",
      exact: true,
    }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", {
      name: "0/3 correct",
      exact: true,
    }),
  ).toBeVisible();
  const before = await page.evaluate(
    (key) => localStorage.getItem(key),
    localKeys.challengeV41,
  );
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
test("V4 Together create, simulated requests, workspace and explicit removal remain local", async ({
  page,
}) => {
  const path = await group(page);
  await page
    .getByLabel("Simulated request status", { exact: true })
    .selectOption("accepted");
  await expect(page.getByText(/Acceptance here does not create/)).toBeVisible();
  await page
    .getByRole("button", {
      name: "Review shareable planning summary",
      exact: true,
    })
    .click();
  await expect(page.locator("pre")).not.toContainText(path);
  await page
    .getByRole("link", { name: "Open planning workspace", exact: true })
    .click();
  await page
    .getByLabel("Itinerary notes", { exact: true })
    .fill("Day 1: lakeside walk. Day 2: a flexible local plan.");
  await page
    .getByRole("button", { name: "Save itinerary notes locally", exact: true })
    .click();
  await page
    .getByLabel("Add a destination idea", { exact: true })
    .selectOption("pokhara");
  await page
    .getByRole("button", { name: "My destination preference", exact: true })
    .click();
  await expect(
    page.getByRole("button", {
      name: "My destination preference",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  await page
    .getByLabel("Expense 1 label", { exact: true })
    .fill("Own rough transport estimate");
  await page.getByLabel("Estimated NPR amount 1", { exact: true }).fill("3000");
  await page
    .getByRole("button", { name: "Save local expense estimate", exact: true })
    .click();
  await page.reload();
  await expect(page.getByLabel("Itinerary notes", { exact: true })).toHaveValue(
    /lakeside walk/,
  );
  await expect(
    page.getByLabel("Estimated NPR amount 1", { exact: true }),
  ).toHaveValue("3000");
  await expect(
    page.getByRole("button", { name: /send.*request|publish|pay now/i }),
  ).toHaveCount(0);
  await page
    .getByText("Remove this private trip draft", { exact: true })
    .click();
  await page
    .getByRole("button", { name: "Review draft removal", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm removal of this draft", exact: true })
    .click();
  await expect(
    page.getByRole("heading", {
      name: "This trip is not on this device.",
      exact: true,
    }),
  ).toBeVisible();
  await page.goto(path);
  await expect(
    page.getByRole("heading", {
      name: "This trip is not on this device.",
      exact: true,
    }),
  ).toBeVisible();
});
test("V4 storage corruption, scoped reset and another browser never reveal records", async ({
  page,
  browser,
}) => {
  await page.goto("/passport");
  await page.evaluate(
    (key) => localStorage.setItem(key, "not-json"),
    localKeys.passport,
  );
  await page.reload();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "Stored local data could not be read",
  );
  await page.getByText("Device data controls", { exact: true }).click();
  await page
    .getByRole("button", { name: "Review local reset", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Confirm local reset", exact: true })
    .click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
  await memory(page);
  const other = await browser.newContext({ proxy: browserProxy(false) });
  await other.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
  const otherPage = await other.newPage();
  await otherPage.goto("http://localhost:3126/passport");
  await expect(
    otherPage.getByText("0 of 77 districts", { exact: true }),
  ).toBeVisible();
  await other.close();
});
test("V4 local summaries reflect Passport and Together without authenticated identity claims", async ({
  page,
}) => {
  await memory(page);
  await group(page);
  await page.goto("/account");
  const summary = page.getByRole("region", {
    name: "Your four ways to travel.",
    exact: true,
  });
  await expect(summary).toContainText("1/77 districts · 1 memories");
  await expect(summary).toContainText("1 private trip draft(s)");
  await expect(summary).toContainText("not a booked or confirmed journey");
  await expect(summary).toContainText(
    "separate from your authenticated profile",
  );
});
test("V4 keyboard, EN/NP controls and accessible untimed practice retain state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto("/passport/districts");
  await page.getByLabel("Search districts", { exact: true }).fill("Mugu");
  await page
    .getByRole("combobox", { name: "Language / भाषा", exact: true })
    .last()
    .selectOption("ne");
  await expect(
    page.getByLabel("जिल्ला खोज्नुहोस्", { exact: true }),
  ).toHaveValue("Mugu");
  await page
    .getByRole("combobox", { name: "Language / भाषा", exact: true })
    .last()
    .selectOption("en");
  await page.goto("/challenge/play?practice=1");
  await page
    .getByRole("button", { name: "Begin practice", exact: true })
    .click();
  const button = page
    .getByRole("group", { name: "Answer choices" })
    .getByRole("button")
    .first();
  await button.focus();
  await expect(button).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#question-heading")).toBeFocused();
  await expect(page.getByRole("timer")).toHaveCount(0);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
const screens = [
  "/discover",
  "/passport",
  "/passport/districts",
  "/passport/memories/new",
  "/passport/achievements",
  "/challenge",
  "/challenge/play?practice=1",
  "/challenge/rewards",
  "/together",
  "/together/create",
  "/account",
];
for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920])
  test(`V4 all experiences reflow at ${width} and 200 percent text`, async ({
    page,
  }) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await memory(page);
    const groupPath = await group(page);
    for (const href of [
      ...screens,
      groupPath,
      `${groupPath}/workspace`,
      "/passport/districts/kaski",
    ]) {
      await page.goto(href);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      if (href.endsWith("/create"))
        await expect(
          page.getByLabel("District", { exact: true }),
        ).toBeVisible();
      if (href.endsWith("/new"))
        await expect(
          page.getByLabel("Destination", { exact: true }),
        ).toBeVisible();
      if (href.endsWith("/workspace"))
        await expect(
          page.getByLabel("Itinerary notes", { exact: true }),
        ).toBeVisible();
      await noOverflow(page);
      await page.evaluate(
        () => (document.documentElement.style.fontSize = "200%"),
      );
      await noOverflow(page);
      if (href === "/passport/districts")
        await expect(
          page.getByLabel("Search districts", { exact: true }),
        ).toBeVisible();
      await page.evaluate(() => (document.documentElement.style.fontSize = ""));
    }
  });
for (const width of [375, 1440])
  test(`V4 major screen screenshots and axe ${width}`, async ({
    page,
  }, info) => {
    test.setTimeout(180000);
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await memory(page);
    const groupPath = await group(page);
    const paths: [string, string][] = [
      ["homepage", "/"],
      ...screens.map(
        (p, i) => [`screen-${i}-${p.split("/")[1]}`, p] as [string, string],
      ),
      ["group-detail", groupPath],
      ["group-workspace", groupPath + "/workspace"],
    ];
    for (const [name, href] of paths) {
      await page.goto(href);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      await noOverflow(page);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await page.screenshot({
        path: info.outputPath(`${name}-${width}.png`),
        fullPage: true,
      });
    }
    await page.clock.install({ time: fixed });
    await page.goto("/challenge/play");
    await page
      .getByRole("button", { name: "Begin daily challenge", exact: true })
      .click();
    await page.screenshot({
      path: info.outputPath(`active-quiz-${width}.png`),
      fullPage: true,
    });
    await page.clock.runFor(16000);
    await expect(
      page.getByRole("heading", {
        name: "0/3 correct",
        exact: true,
      }),
    ).toBeVisible();
    await page.screenshot({
      path: info.outputPath(`quiz-result-${width}.png`),
      fullPage: true,
    });
  });

test("V4 mobile submission keeps its intended target", async ({
  page,
}, info) => {
  await page.setViewportSize({ width: 375, height: 1000 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const probe: unknown[] = [];
    (window as unknown as { v4ClickProbe: unknown[] }).v4ClickProbe = probe;
    for (const name of [
      "pointerdown",
      "pointerup",
      "click",
      "focusin",
      "focusout",
    ])
      document.addEventListener(
        name,
        (e) => {
          const target = e.target as HTMLElement;
          probe.push({
            type: name,
            tag: target.tagName,
            text:
              target.tagName === "BUTTON"
                ? target.textContent?.slice(0, 60)
                : undefined,
            dockHidden: document
              .querySelector("[data-mobile-dock]")
              ?.hasAttribute("hidden"),
            y: target.getBoundingClientRect().y,
          });
        },
        true,
      );
  });
  try {
    await memory(page);
  } finally {
    await info.attach("mobile-submit-events", {
      body: JSON.stringify(
        await page.evaluate(
          () => (window as unknown as { v4ClickProbe: unknown[] }).v4ClickProbe,
        ),
        null,
        2,
      ),
      contentType: "application/json",
    });
  }
});

test("V4 local photograph preview never uploads or persists the photograph", async ({
  page,
}) => {
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") posts.push(new URL(r.url()).pathname);
  });
  await page.goto("/passport/memories/new");
  await page.getByLabel("Destination", { exact: true }).fill("Pokhara");
  await page.getByLabel("District", { exact: true }).selectOption("kaski");
  await page.getByLabel("Visit date", { exact: true }).fill("2020-01-02");
  await page
    .getByLabel("Trip title", { exact: true })
    .fill("Private local photo preview");
  await page
    .getByLabel("Photograph preview", { exact: true })
    .setInputFiles(
      fileURLToPath(
        new URL(
          "../../../public/images/discovery/pokhara.webp",
          import.meta.url,
        ),
      ),
    );
  await expect(
    page.getByRole("img", {
      name: "Your selected local photograph preview",
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Save memory on this device", exact: true })
    .click();
  await expect(
    page.getByText("Memory saved privately on this device.", { exact: true }),
  ).toBeVisible();
  const raw = await page.evaluate(
    (key) => localStorage.getItem(key),
    localKeys.passport,
  );
  expect(raw).not.toMatch(/blob:|base64|pokhara.webp|"photo"/i);
  expect(posts).toEqual([]);
});
test("V4 rapid answer submissions do not skip a question or duplicate local scoring", async ({
  page,
}) => {
  await page.clock.install({ time: fixed });
  await page.goto("/challenge/play");
  await page
    .getByRole("button", { name: "Begin daily challenge", exact: true })
    .click();
  const q = questionSets[dailySet(day)]![0]!;
  const button = page
    .getByRole("button")
    .filter({ hasText: q.options[q.answer] })
    .first();
  await button.evaluate((el: HTMLButtonElement) => {
    el.click();
    el.click();
  });
  await expect(page.locator("#question-heading")).toHaveText(
    questionSets[dailySet(day)]![1]!.prompt,
  );
  const c = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!),
    localKeys.challengeV41,
  );
  expect(c.attempts).toHaveLength(1);
  expect(c.attempts[0].answers).toHaveLength(1);
});
test("V4 a sourced photo question has a visible credited failure state at enlarged text", async ({
  page,
}) => {
  await page.clock.install({ time: new Date("2026-06-21T06:00:00Z") });
  await page.setViewportSize({ width: 320, height: 1000 });
  await page.route("**/_next/image?**", (r) => r.abort());
  await page.goto("/challenge/monthly");
  await page
    .getByRole("button", { name: "Begin monthly challenge", exact: true })
    .click();
  const set = monthlyQuestions("2026-06");
  let assertedPhoto = false;
  for (const q of set) {
    if (q.photo) {
      assertedPhoto = true;
      await expect(
        page.getByText("Destination photograph unavailable", { exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: "Iamavinashk", exact: true }),
      ).toBeVisible();
      await page.evaluate(
        () => (document.documentElement.style.fontSize = "200%"),
      );
      await noOverflow(page);
      const text = page.getByText("Destination photograph unavailable", {
        exact: true,
      });
      const bounds = await text.boundingBox();
      const frame = await text.locator("..").boundingBox();
      expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(
        frame!.y + frame!.height,
      );
      break;
    }
    await page
      .getByRole("button")
      .filter({ hasText: q.options[q.answer] })
      .first()
      .click();
  }
  expect(assertedPhoto).toBe(true);
});
test("V4 editing a group draft preserves its identity and private workspace", async ({
  page,
}) => {
  const path = await group(page);
  await page
    .getByRole("link", { name: "Open planning workspace", exact: true })
    .click();
  await page
    .getByLabel("Itinerary notes", { exact: true })
    .fill("Keep this private itinerary.");
  await page
    .getByRole("button", { name: "Save itinerary notes locally", exact: true })
    .click();
  await page.goto(path);
  await page
    .getByRole("link", { name: "Edit trip draft", exact: true })
    .click();
  await page
    .getByLabel("Trip title", { exact: true })
    .fill("Updated private Pokhara plan");
  await page
    .getByRole("button", { name: "Continue to group preferences", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Review private draft", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Save private trip draft", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Open your trip draft", exact: true })
    .click();
  await expect(page).toHaveURL(new RegExp(`${path}$`));
  expect(new URL(page.url()).pathname).toBe(path);
  await page.goto(path + "/workspace");
  await expect(page.getByLabel("Itinerary notes", { exact: true })).toHaveValue(
    "Keep this private itinerary.",
  );
  expect(
    await page.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).drafts.length,
      localKeys.together,
    ),
  ).toBe(1);
});
