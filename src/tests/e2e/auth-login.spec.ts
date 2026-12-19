import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

// Inert credentials only. Successful/credential Auth outcomes never reach the
// server: browser interception supplies them. The isolated Next server also
// blocks all outbound fetch/HTTP independently, including SDK background paths.
const EMAIL = "traveler@example.invalid",
  PASSWORD = "  INERT_browser_password  ";
const endpoint = "**/auth/login";
const email = (page: Page) =>
  page.getByLabel("Email address", { exact: false });
const password = (page: Page) => page.getByLabel("Password", { exact: false });
const submit = (page: Page) =>
  page.getByRole("button", { name: "Sign in", exact: true });
const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", (error) => messages.push(error.message));
  page.on("console", (message) => {
    if (message.text().includes(PASSWORD))
      messages.push("Inert credential was logged");
  });
  await page.route("**/*", (route) =>
    ["localhost", "127.0.0.1"].includes(new URL(route.request().url()).hostname)
      ? route.continue()
      : route.abort(),
  );
});
test.afterEach(({ page }) => expect(errors.get(page)).toEqual([]));
async function fill(page: Page, path = "/login") {
  await page.goto(path);
  await expect(submit(page)).toBeEnabled();
  await email(page).fill(EMAIL);
  await password(page).fill(PASSWORD);
}

test("login uses branded native credential fields and honest navigation", async ({
  page,
}) => {
  const calls: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes("/auth/login")) calls.push(r.method());
  });
  const response = await page.goto("/login");
  await expect(submit(page)).toBeEnabled();
  expect(response?.headers()["cache-control"]).toContain("no-store");
  expect(response?.headers()["referrer-policy"]).toBe("no-referrer");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Welcome back",
  );
  await expect(email(page)).toHaveAttribute("autocomplete", "username");
  await expect(email(page)).toHaveAttribute("type", "email");
  await expect(password(page)).toHaveAttribute(
    "autocomplete",
    "current-password",
  );
  await expect(password(page)).toHaveAttribute("type", "password");
  await expect(page.locator("form")).toHaveAttribute("method", "post");
  await expect(page.locator("#login-signup-availability")).toBeVisible();
  await expect(page.locator("#login-recovery-availability")).toBeVisible();
  await expect(page.locator('a[href*="admin"],a[href*="agency"]')).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("link", { name: "Forgot password?", exact: true }),
  ).toHaveAttribute("href", "/forgot-password");
  await expect(
    page.getByRole("link", { name: "Create a traveler account", exact: true }),
  ).toHaveAttribute("href", "/signup");
  expect(calls).toEqual([]);
});

test("keyboard show/hide preserves password-manager values and successful login sends one private POST", async ({
  page,
}) => {
  let calls = 0;
  await page.route(endpoint, (route) => {
    calls++;
    expect(route.request().method()).toBe("POST");
    expect(route.request().postDataJSON()).toEqual({
      email: EMAIL,
      password: PASSWORD,
      next: "/",
    });
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: '{"state":"signed_in","next":"/"}',
    });
  });
  await fill(page);
  await email(page).focus();
  await page.keyboard.press("Tab");
  await expect(password(page)).toBeFocused();
  await page.keyboard.press("Tab");
  const show = page.getByRole("button", { name: "Show password", exact: true });
  await expect(show).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(password(page)).toHaveAttribute("type", "text");
  await expect(password(page)).toHaveValue(PASSWORD);
  await page.keyboard.press("Space");
  await expect(password(page)).toHaveAttribute("type", "password");
  await expect(password(page)).toHaveValue(PASSWORD);
  await page.keyboard.press("Tab");
  await expect(submit(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("http://localhost:3126/");
  expect(calls).toBe(1);
  await page.goBack();
  await expect(password(page)).toHaveValue("");
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length]),
  ).toEqual([0, 0]);
  expect(await page.content()).not.toContain(PASSWORD);
});

test("invalid fields are associated with their errors and receive focus without an Auth request", async ({
  page,
}) => {
  let calls = 0;
  await page.route(endpoint, (r) => {
    calls++;
    return r.abort();
  });
  await page.goto("/login");
  await expect(submit(page)).toBeEnabled();
  await submit(page).click();
  await expect(email(page)).toBeFocused();
  for (const field of [email(page), password(page)]) {
    await expect(field).toHaveAttribute("aria-invalid", "true");
    const id = await field.getAttribute("aria-describedby");
    expect(id).toBeTruthy();
    await expect(page.locator(`#${id}`)).toBeVisible();
  }
  await email(page).fill("invalid-email");
  await submit(page).click();
  await expect(email(page)).toBeFocused();
  expect(calls).toBe(0);
});

test("pending sign-in disables the form and guards rapid native submissions", async ({
  page,
}) => {
  let calls = 0;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(endpoint, async (route) => {
    calls++;
    await gate;
    await route.fulfill({
      status: 401,
      contentType: "application/json",
      body: '{"state":"credentials"}',
    });
  });
  await fill(page);
  await page.locator("form").evaluate((form) => {
    (form as HTMLFormElement).requestSubmit();
    (form as HTMLFormElement).requestSubmit();
  });
  try {
    await expect(
      page.getByRole("button", { name: "Signing in…", exact: true }),
    ).toBeDisabled();
    await expect(password(page)).toBeDisabled();
    await expect(
      page.getByRole("form", { name: "Sign in", exact: true }),
    ).toHaveAttribute("aria-busy", "true");
    await expect.poll(() => calls).toBe(1);
  } finally {
    release();
  }
  await expect(submit(page)).toBeEnabled();
  expect(calls).toBe(1);
  await expect(password(page)).toHaveValue("");
});

test("credential/confirmation failures use generic feedback and allow a fresh manual attempt", async ({
  page,
}) => {
  let calls = 0;
  await page.route(endpoint, (route) => {
    calls++;
    return route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({
        state: "credentials",
        provider_detail: EMAIL + PASSWORD + "email_not_confirmed",
      }),
    });
  });
  await fill(page);
  await submit(page).click();
  const feedback = page
    .getByRole("status")
    .filter({ hasText: "We couldn’t sign you in with those details." });
  await expect(feedback).toBeFocused();
  await expect(feedback).toContainText(
    "complete any required email confirmation",
  );
  await expect(password(page)).toHaveValue("");
  await expect(email(page)).toHaveValue(EMAIL);
  await expect(submit(page)).toBeEnabled();
  expect(await page.content()).not.toContain("email_not_confirmed");
  expect(await page.content()).not.toContain(PASSWORD);
  await password(page).fill(PASSWORD);
  await submit(page).click();
  await expect.poll(() => calls).toBe(2);
});

for (const mode of [
  "unavailable",
  "network",
  "malformed",
  "unsafe-next",
  "unexpected-next",
  "missing-session-outcome",
])
  test(`uncertain ${mode} outcome cannot auto-retry, leak details or redirect`, async ({
    page,
  }) => {
    let calls = 0;
    await page.route(endpoint, (route) => {
      calls++;
      if (mode === "network") return route.abort();
      return route.fulfill({
        status: mode === "unavailable" ? 503 : 200,
        contentType: "application/json",
        body:
          mode === "malformed"
            ? "{"
            : JSON.stringify(
                mode === "unavailable"
                  ? { state: "unavailable", message: PASSWORD }
                  : {
                      state:
                        mode === "missing-session-outcome"
                          ? "unexpected"
                          : "signed_in",
                      next:
                        mode === "unsafe-next"
                          ? "https://evil.example"
                          : "/packages",
                    },
              ),
      });
    });
    await fill(page);
    await submit(page).click();
    await expect(
      page
        .getByRole("status")
        .filter({ hasText: "We couldn’t confirm sign-in." }),
    ).toBeFocused();
    await expect(submit(page)).toBeDisabled();
    await expect(password(page)).toHaveValue("");
    expect(calls).toBe(1);
    await expect(page).toHaveURL("http://localhost:3126/login");
    expect(await page.content()).not.toContain(PASSWORD);
  });

test("an explicitly approved internal destination is retained", async ({
  page,
}) => {
  await page.route(endpoint, (route) => {
    expect(route.request().postDataJSON().next).toBe("/packages");
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: '{"state":"signed_in","next":"/packages"}',
    });
  });
  await fill(page, "/login?next=%2Fpackages");
  await submit(page).click();
  await expect(page).toHaveURL("http://localhost:3126/packages");
});

test("real local rejection paths scrub unsafe URLs without following canonical redirects or contacting Auth", async ({
  request,
}) => {
  for (const query of [
    "next=https://evil.example",
    "next=//evil.example",
    "next=/dashboard",
    "next=/&next=/packages",
    "email=INERT_PRIVATE",
  ]) {
    const response = await request.get("/login?" + query, { maxRedirects: 0 });
    expect(response.status()).toBe(303);
    expect(response.headers().location).toBe(
      "https://ghumnenp.vercel.app/login",
    );
    expect(await response.text()).not.toContain("INERT_PRIVATE");
  }
  expect((await request.get("/auth/login")).status()).toBe(405);
  const response = await request.post("/auth/login", {
    headers: { origin: "https://evil.example" },
    data: { email: EMAIL, password: PASSWORD },
  });
  expect(response.status()).toBe(403);
  expect(response.headers()["set-cookie"]).toBeUndefined();
  expect(await response.text()).not.toContain(PASSWORD);
  const landing = await request.get("/login", {
    headers: { cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT_OLD_SESSION" },
  });
  expect(landing.status()).toBe(200);
  expect(landing.headers()["cache-control"]).toContain("no-store");
  expect(landing.headers()["set-cookie"]).toBeUndefined();
  expect(await landing.text()).not.toContain("INERT_OLD_SESSION");
});

test("without JavaScript the credentials form stays disabled with an explanation", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
  await page.goto("http://localhost:3126/login");
  await expect(submit(page)).toBeDisabled();
  await expect(
    page.getByText("Enable JavaScript to use this sign-in form.", {
      exact: false,
    }),
  ).toBeVisible();
  await context.close();
});

for (const width of [320, 375, 768, 1440])
  test(`login reflows and remains keyboard accessible at ${width}px and 200% text`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/login");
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
        submit(page),
        page.getByRole("button", { name: "Show password", exact: true }),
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
    await page.evaluate(async () => {
      document.documentElement.style.fontSize = "100%";
      window.scrollTo(0, 0);
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
    });
    await email(page).focus();
    await page.keyboard.press("Tab");
    await expect(password(page)).toBeFocused();
    await page.evaluate(() => window.scrollTo(0, 0));
    await mkdir("test-results/auth-turn4a/screenshots", { recursive: true });
    await page.screenshot({
      path: `test-results/auth-turn4a/screenshots/login-${width}.png`,
      fullPage: true,
    });
    await page.screenshot({
      path: `test-results/auth-turn4a/screenshots/login-${width}-viewport.png`,
    });
  });
