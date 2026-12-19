import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

const EMAIL = "traveler@example.invalid",
  PASSWORD = "  INERT_signup_123  ";
const endpoint = "**/auth/signup";
const email = (page: Page) =>
  page.getByLabel("Email address", { exact: false });
const password = (page: Page) => page.locator("#signup-password");
const confirmation = (page: Page) =>
  page.getByLabel("Confirm password", { exact: false });
const submit = (page: Page) =>
  page.getByRole("button", { name: "Create traveler account", exact: true });
const problems = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const messages: string[] = [];
  problems.set(page, messages);
  page.on("pageerror", (error) => messages.push(error.message));
  page.on("console", (message) => {
    if (message.text().includes(PASSWORD))
      messages.push("Inert credential logged");
  });
  await page.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});
test.afterEach(({ page }) => expect(problems.get(page)).toEqual([]));
async function fill(page: Page) {
  await page.goto("/signup");
  await expect(submit(page)).toBeEnabled();
  await email(page).fill(EMAIL);
  await password(page).fill(PASSWORD);
  await confirmation(page).fill(PASSWORD);
}
const pendingOutcome = {
  status: 200,
  contentType: "application/json",
  body: '{"state":"check_email"}',
};

test("signup has native password-manager fields, clearly mock guidance and honest links", async ({
  page,
}) => {
  const response = await page.goto("/signup");
  await expect(submit(page)).toBeEnabled();
  expect(response?.headers()["cache-control"]).toContain("no-store");
  expect(response?.headers()["referrer-policy"]).toBe("no-referrer");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Start your next journey",
  );
  await expect(
    page.getByText("Local demonstration only.", { exact: false }),
  ).toBeVisible();
  await expect(email(page)).toHaveAttribute("autocomplete", "username");
  for (const field of [password(page), confirmation(page)]) {
    await expect(field).toHaveAttribute("autocomplete", "new-password");
    await expect(field).toHaveAttribute("type", "password");
  }
  await expect(
    page.getByRole("link", { name: "Sign in", exact: true }),
  ).toHaveAttribute("href", "/login");
  await expect(
    page.locator(
      'a[href*="resend"],a[href*="admin"],a[href*="agency"],a[href*="recovery"]',
    ),
  ).toHaveCount(0);
});
test("valid registration sends one private POST, clears credentials and focuses conditional email guidance", async ({
  page,
}) => {
  let calls = 0;
  await page.route(endpoint, (route) => {
    calls++;
    expect(route.request().method()).toBe("POST");
    expect(route.request().postDataJSON()).toEqual({
      email: EMAIL,
      password: PASSWORD,
      confirmPassword: PASSWORD,
    });
    return route.fulfill(pendingOutcome);
  });
  await fill(page);
  await submit(page).click();
  await expect(
    page.getByRole("heading", { name: "Check your email" }),
  ).toBeVisible();
  await expect(
    page
      .locator('[role="status"]')
      .filter({ has: page.getByRole("heading", { name: "Check your email" }) }),
  ).toBeFocused();
  await expect(
    page.getByText("If registration can proceed,", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "After successful confirmation, another sign-in is not needed there.",
      { exact: false },
    ),
  ).toBeVisible();
  await expect(
    page.getByText("Confirm email before signing in.", { exact: false }),
  ).toHaveCount(0);
  await expect(
    page.getByText("This page cannot confirm delivery", { exact: false }),
  ).toBeVisible();
  expect(await page.content()).not.toContain(EMAIL);
  expect(await page.content()).not.toContain(PASSWORD);
  expect(calls).toBe(1);
  expect(await page.context().cookies()).toEqual([]);
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length]),
  ).toEqual([0, 0]);
  await expect(page).toHaveURL("http://localhost:3126/signup");
  await mkdir("test-results/auth-turn4b/screenshots", { recursive: true });
  await page.screenshot({
    path: "test-results/auth-turn4b/screenshots/signup-check-email.png",
    fullPage: true,
  });
});
test("invalid email, weak mock password and mismatch focus field-level accessible errors without HTTP", async ({
  page,
}) => {
  let calls = 0;
  await page.route(endpoint, (r) => {
    calls++;
    return r.abort();
  });
  await fill(page);
  await email(page).fill("bad");
  await password(page).fill("short");
  await confirmation(page).fill("different");
  await submit(page).click();
  await expect(email(page)).toBeFocused();
  for (const field of [email(page), password(page), confirmation(page)]) {
    await expect(field).toHaveAttribute("aria-invalid", "true");
    const ids = (await field.getAttribute("aria-describedby"))!.split(" ");
    await expect(page.locator(`#${ids.at(-1)}`)).toBeVisible();
  }
  await email(page).fill(EMAIL);
  await submit(page).click();
  await expect(password(page)).toBeFocused();
  await password(page).fill(PASSWORD);
  await submit(page).click();
  await expect(confirmation(page)).toBeFocused();
  expect(calls).toBe(0);
});
test("pending signup guards rapid submissions synchronously and does not allow an in-place second attempt", async ({
  page,
}) => {
  let calls = 0,
    release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(endpoint, async (route) => {
    calls++;
    await gate;
    await route.fulfill(pendingOutcome);
  });
  await fill(page);
  await page.locator("form").evaluate((form) => {
    (form as HTMLFormElement).requestSubmit();
    (form as HTMLFormElement).requestSubmit();
  });
  try {
    await expect(
      page.getByRole("button", { name: "Submitting registration…" }),
    ).toBeDisabled();
    await expect(password(page)).toBeDisabled();
    await expect(
      page.getByRole("form", { name: "Create traveler account" }),
    ).toHaveAttribute("aria-busy", "true");
    await expect.poll(() => calls).toBe(1);
  } finally {
    release();
  }
  await expect(
    page.getByRole("heading", { name: "Check your email" }),
  ).toBeVisible();
  await expect(submit(page)).toHaveCount(0);
  expect(calls).toBe(1);
});
for (const kind of [
  "service",
  "network",
  "malformed",
  "unexpected-success",
  "redirect",
])
  test(`${kind} outcome stops without retry or private provider detail`, async ({
    page,
  }) => {
    let calls = 0;
    await page.route(endpoint, (route) => {
      calls++;
      if (kind === "network") return route.abort("failed");
      if (kind === "redirect")
        return route.fulfill({
          status: 302,
          headers: { location: "https://evil.example" },
        });
      return route.fulfill({
        status: kind === "service" ? 503 : 200,
        contentType: "application/json",
        body:
          kind === "malformed"
            ? "invalid"
            : kind === "unexpected-success"
              ? '{"state":"signed_in","next":"https://evil.example"}'
              : '{"state":"unavailable"}',
      });
    });
    await fill(page);
    await submit(page).click();
    await expect(
      page.getByRole("heading", {
        name: "Registration could not be confirmed",
      }),
    ).toBeVisible();
    await expect(
      page.getByText("The request may have completed.", { exact: false }),
    ).toBeVisible();
    await expect(submit(page)).toHaveCount(0);
    expect(calls).toBe(1);
    expect(await page.content()).not.toContain(PASSWORD);
    await expect(page).toHaveURL("http://localhost:3126/signup");
  });
test("keyboard show/hide controls preserve both new-password values and announce visibility", async ({
  page,
}) => {
  await fill(page);
  await email(page).focus();
  await page.keyboard.press("Tab");
  await expect(password(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Show password", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(password(page)).toHaveAttribute("type", "text");
  await expect(password(page)).toHaveValue(PASSWORD);
  await page.keyboard.press("Space");
  await expect(password(page)).toHaveAttribute("type", "password");
  await page.keyboard.press("Tab");
  await expect(confirmation(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("button", { name: "Show confirmation password" }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(confirmation(page)).toHaveAttribute("type", "text");
  await expect(confirmation(page)).toHaveValue(PASSWORD);
  await expect(
    page.getByText("Confirmation password is visible.", { exact: true }),
  ).toHaveCount(1);
});
test("local server rejects query redirects, CSRF and actual mock signup; no old session refresh", async ({
  request,
}) => {
  for (const query of [
    "next=//evil.example",
    "next=/packages",
    "email=INERT_PRIVATE",
    "token_hash=INERT_PRIVATE",
  ]) {
    const response = await request.get("/signup?" + query, { maxRedirects: 0 });
    expect(response.status()).toBe(303);
    expect(response.headers().location).toBe(
      "https://ghumnenp.vercel.app/signup",
    );
    expect(await response.text()).not.toContain("INERT_PRIVATE");
  }
  expect((await request.get("/auth/signup")).status()).toBe(405);
  const result = await request.post("/auth/signup", {
    headers: { origin: "https://evil.example" },
    data: { email: EMAIL, password: PASSWORD },
  });
  expect(result.status()).toBe(403);
  expect(result.headers()["set-cookie"]).toBeUndefined();
  const held = await request.post("/auth/signup", {
    headers: { origin: "http://localhost:3126" },
    data: { email: EMAIL, password: PASSWORD },
  });
  expect(held.status()).toBe(403);
  const page = await request.get("/signup", {
    headers: { cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT_OLD" },
  });
  expect(page.status()).toBe(200);
  expect(page.headers()["set-cookie"]).toBeUndefined();
  expect(await page.text()).not.toContain("INERT_OLD");
});
test("no JavaScript keeps registration disabled and explains the requirement", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
  await page.goto("http://localhost:3126/signup");
  await expect(submit(page)).toBeDisabled();
  await expect(
    page.getByText("Enable JavaScript to use this registration form.", {
      exact: false,
    }),
  ).toBeVisible();
  await context.close();
});
for (const width of [320, 375, 768, 1440])
  test(`signup reflows, retains 44px controls and passes axe at ${width}px and 200% text`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/signup");
    await expect(submit(page)).toBeEnabled();
    for (const size of ["100%", "200%"]) {
      await page.evaluate((value) => {
        document.documentElement.style.fontSize = value;
      }, size);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      for (const control of [
        email(page),
        password(page),
        confirmation(page),
        submit(page),
        page.getByRole("button", { name: "Show password", exact: true }),
        page.getByRole("button", { name: "Show confirmation password" }),
      ])
        expect((await control.boundingBox())!.height).toBeGreaterThanOrEqual(
          44,
        );
      expect(
        (
          await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
            .analyze()
        ).violations,
      ).toEqual([]);
    }
    // Fresh document after enlarged-text checks avoids stale full-page capture metrics.
    await page.goto("/signup");
    await expect(submit(page)).toBeEnabled();
    await page.evaluate(() => document.fonts.ready);
    await mkdir("test-results/auth-turn4b/screenshots", { recursive: true });
    await page.screenshot({
      path: `test-results/auth-turn4b/screenshots/signup-${width}.png`,
      fullPage: true,
    });
  });
