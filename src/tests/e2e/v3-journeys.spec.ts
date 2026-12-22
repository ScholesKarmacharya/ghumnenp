import { test, expect, type Page, type TestInfo } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const found: string[] = [];
  errors.set(page, found);
  page.on("pageerror", (e) => found.push(e.message));
  await page.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
  await page.route("**/auth/account", (r) =>
    r.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ state: "unavailable" }),
    }),
  );
});
test.afterEach(({ page }) => {
  expect(errors.get(page)).toEqual([]);
});
async function shot(page: Page, info: TestInfo, name: string) {
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  for (const image of await page.locator("img:visible").all()) {
    await image.scrollIntoViewIfNeeded();
    await image
      .evaluate((node: HTMLImageElement) => node.decode())
      .catch(() => undefined);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({
    path: info.outputPath(`${name}.png`),
    fullPage: true,
    animations: "disabled",
  });
}

test("V3 journey E: save a destination locally, return and remove without an account", async ({
  page,
}) => {
  await page.goto("/destinations/mustang");
  await page
    .getByRole("button", {
      name: "Save destination on this device",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("button", {
      name: "Remove favorite destination",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  await page.goto("/saved");
  const space = page.getByRole("region", { name: "Your planning space" });
  await expect(
    space.getByRole("link", { name: "Mustang", exact: true }),
  ).toBeVisible();
  await space.getByRole("link", { name: "Mustang", exact: true }).click();
  await expect(page).toHaveURL(/\/destinations\/mustang$/);
  await page
    .getByRole("button", { name: "Remove favorite destination", exact: true })
    .click();
  await page.goto("/saved");
  await expect(
    space.getByRole("link", { name: "Mustang", exact: true }),
  ).toHaveCount(0);
});
test("V3 private inquiry review never sends, stores or leaks contact data into URLs", async ({
  page,
}) => {
  const writes: string[] = [];
  page.on("request", (r) => {
    if (r.method() !== "GET") writes.push(r.url());
  });
  await page.goto("/inquiry");
  const form = page.getByRole("form", { name: /Ask Not selected/ });
  await form.getByLabel("Your name").fill("Local test traveler");
  await form
    .getByLabel("Email (optional for this draft)", { exact: true })
    .fill("local@example.invalid");
  await form.getByLabel("Total group budget (NPR, optional)").fill("12500.50");
  await form.getByLabel("Additional message").fill("Which costs are excluded?");
  await form.getByRole("button", { name: "Review inquiry draft" }).click();
  await expect(
    form.getByRole("heading", { name: "Your inquiry draft" }),
  ).toBeVisible();
  await expect(form.locator("pre")).toContainText("nothing has been sent");
  await expect(page).toHaveURL("http://localhost:3126/inquiry");
  expect(
    await page.evaluate(() =>
      Object.values(localStorage).some((v) =>
        String(v).includes("local@example.invalid"),
      ),
    ),
  ).toBe(false);
  expect(writes).toEqual([]);
  await form.getByRole("button", { name: "Clear private draft" }).click();
  await expect(form.getByLabel("Your name")).toHaveValue("");
  await expect(form.locator("pre")).toHaveCount(0);
});
test("V3 canonical sharing uses explicit preferences and no browser service request", async ({
  page,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: {
        writeText: async (text: string) => {
          (window as unknown as { __copied: string }).__copied = text;
        },
      },
    });
  });
  await page.goto(
    "/packages/compare?destination=mustang&travelers=6&startsOn=2035-01-03",
  );
  await page.getByText("Share this page", { exact: true }).click();
  await page.getByRole("button", { name: "Copy link", exact: true }).click();
  expect(
    await page.evaluate(
      () => (window as unknown as { __copied: string }).__copied,
    ),
  ).toBe("https://ghumnenp.vercel.app/packages/compare");
  await page
    .getByRole("checkbox", { name: /Include applied trip preferences/ })
    .check();
  await page.getByRole("button", { name: "Copy link", exact: true }).click();
  expect(
    await page.evaluate(
      () => (window as unknown as { __copied: string }).__copied,
    ),
  ).toContain("travelers=6");
  await expect(page.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute(
    "href",
    /^https:\/\/wa.me\//,
  );
});
test("V3 journey I: Nepali language preserves applied search, unsaved drafts and device preference", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 1000 });
  await page.goto("/packages?destination=mustang&travelers=4");
  await page.getByRole("button", { name: /Filters and dates/ }).click();
  const form = page.getByRole("form", { name: "Refine package search" });
  await form.locator('input[name="maxBudget"]').fill("12500");
  await page
    .getByRole("contentinfo")
    .getByRole("combobox", { name: "Language / भाषा" })
    .focus();
  await page
    .getByRole("contentinfo")
    .getByRole("combobox", { name: "Language / भाषा" })
    .selectOption("ne");
  await expect(page.locator("html")).toHaveAttribute("lang", "ne");
  await expect(form.locator('input[name="maxBudget"]')).toHaveValue("12500");
  await expect(page).toHaveURL(/destination=mustang&travelers=4$/);
  const dock = page.locator("[data-mobile-dock]");
  await dock.getByRole("link", { name: "खोज यात्रा", exact: true }).click();
  await expect(page).toHaveURL(/\/discover$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "ne");
  await expect(
    page.getByRole("heading", { name: "मुस्ताङ", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "ne");
});
test("V3 mobile dock hides while typing and returns without covering the input", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/");
  const dock = page.locator("[data-mobile-dock]");
  // This test exercises mounted focus listeners. SSR deliberately omits the
  // dock and disables the menu until hydration; verify controller readiness
  // before testing its interactive lifecycle, without relaxing any assertion.
  await expect(
    page.getByRole("button", { name: "Open navigation menu", exact: true }),
  ).toBeEnabled();
  await expect(dock).toBeVisible();
  await page.locator("#home-destination").focus();
  await expect(dock).toBeHidden();
  await page.locator("#hero-title").click();
  await expect(dock).toBeVisible();
  expect(
    await dock
      .getByRole("link")
      .evaluateAll((links) =>
        links.every((l) => l.getBoundingClientRect().height >= 44),
      ),
  ).toBe(true);
});
test("V3 public agency and preview routes never expose synthetic commercial data in Production", async ({
  page,
}) => {
  await page.goto("/agencies");
  await expect(
    page.getByRole("heading", { name: "Agency profiles are not live yet" }),
  ).toBeVisible();
  await page.goto("/agencies/demo-agency-0");
  await expect(
    page.getByRole("heading", {
      name: "Agency information is not available yet",
    }),
  ).toBeVisible();
  await expect(page.getByRole("main")).toHaveCount(1);
  await expect(page.getByRole("main")).not.toContainText(
    /Demonstration agency|NPR \d|4\.\d\/5/,
  );
  const response = await page.goto("/ui-preview/agencies/demo-agency-0");
  expect(response?.status()).toBe(404);
  await expect(page.locator("main")).not.toContainText(
    "Development design demonstration",
  );
});
test("V3 journey F navigates account, login, signup and recovery without Auth mutations", async ({
  page,
}) => {
  const posts: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") posts.push(r.url());
  });
  await page.goto("/account");
  await page
    .getByRole("link", { name: "Back to sign in", exact: true })
    .click();
  await page
    .getByRole("link", { name: "Create a traveler account", exact: true })
    .click();
  await expect(page).toHaveURL(/\/signup$/);
  await page.getByRole("link", { name: "Sign in", exact: true }).click();
  await page
    .getByRole("link", { name: "Forgot password?", exact: true })
    .click();
  await expect(page).toHaveURL(/\/forgot-password$/);
  expect(posts).toEqual([]);
});
for (const width of [320, 375, 390, 430, 768, 1024, 1440, 1920])
  test(`V3 public screens reflow at ${width} and 200 percent text`, async ({
    page,
  }, info) => {
    test.setTimeout(120000);
    await page.setViewportSize({ width, height: 1000 });
    for (const path of [
      "/",
      "/destinations",
      "/destinations/mustang",
      "/packages",
      "/packages/compare",
      "/saved",
      "/agencies",
      "/inquiry",
      "/login",
      "/signup",
      "/account",
    ]) {
      await page.goto(path);
      await expect(page.getByRole("main")).toHaveCount(1);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      if (!["/login", "/signup", "/account"].includes(path))
        await expect(page.locator("[data-native-menu-trigger]")).toBeEnabled();
      for (const fontSize of ["100%", "200%"]) {
        await page.evaluate((s) => {
          document.documentElement.style.fontSize = s;
        }, fontSize);
        if (
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          )
        ) {
          await info.attach("page-overflow-elements", {
            body: JSON.stringify(
              await page.evaluate(() =>
                [...document.querySelectorAll<HTMLElement>("body *")]
                  .filter((e) => {
                    if (
                      e.getBoundingClientRect().right <= innerWidth + 1 ||
                      !e.getClientRects().length
                    )
                      return false;
                    for (
                      let p = e.parentElement;
                      p && p !== document.body;
                      p = p.parentElement
                    )
                      if (
                        ["auto", "scroll", "hidden", "clip"].includes(
                          getComputedStyle(p).overflowX,
                        ) &&
                        p.getBoundingClientRect().right <= innerWidth + 1
                      )
                        return false;
                    return true;
                  })
                  .slice(0, 20)
                  .map((e) => ({
                    tag: e.tagName,
                    id: e.id,
                    className: e.className,
                    width: e.getBoundingClientRect().width,
                    right: e.getBoundingClientRect().right,
                  })),
              ),
            ),
            contentType: "application/json",
          });
          await page.screenshot({
            path: info.outputPath("overflow-diagnostic.png"),
            fullPage: true,
          });
        }
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${path} at ${fontSize}`,
        ).toBe(true);
      }
    }
  });
test("V3 fresh representative public screenshots and accessibility", async ({
  page,
}, info) => {
  test.setTimeout(180000);
  for (const [name, path, width] of [
    ["homepage-desktop", "/", 1440],
    ["homepage-mobile", "/", 375],
    ["explore-destinations", "/destinations", 1440],
    ["destination-tablet", "/destinations/mustang", 768],
    [
      "marketplace-unavailable",
      "/packages?destination=mustang&travelers=4",
      1440,
    ],
    ["mobile-filters", "/packages", 375],
    ["comparison-unavailable", "/packages/compare", 375],
    ["saved-trips", "/saved", 375],
    ["login-desktop", "/login", 1440],
    ["login-mobile", "/login", 375],
    ["signup-mobile", "/signup", 375],
    ["traveler-account", "/account", 375],
    ["inquiry-interface", "/inquiry", 375],
    ["mobile-navigation", "/", 390],
  ] as const) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(path);
    if (name === "mobile-filters")
      await page.getByRole("button", { name: /Filters and dates/ }).click();
    await shot(page, info, name);
    if (
      ["homepage-mobile", "destination-tablet", "inquiry-interface"].includes(
        name,
      )
    )
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  }
  await page.goto("/#trip-finder");
  await page.getByRole("button", { name: "Show all preferences" }).click();
  await page.locator("#trip-finder").screenshot({
    path: info.outputPath("smart-trip-finder.png"),
    animations: "disabled",
  });
  await page
    .getByRole("contentinfo")
    .getByRole("combobox", { name: "Language / भाषा" })
    .selectOption("ne");
  await page.goto("/destinations");
  await shot(page, info, "nepali-mobile");
});
