import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { ACCOUNT_EVENT_KEY } from "@/features/auth/account-events";

// Explicit browser-intercepted identity fixture, never an application dataset.
const ACCOUNT = {
  email: "traveler@example.invalid",
  emailConfirmed: true,
  displayName: "नेपाल यात्री",
  updatedAt: "2026-10-22T12:00:00.123456+00:00",
  revision: "a".repeat(64),
};
const endpoint = "**/auth/account",
  profile = "**/auth/account/profile",
  logout = "**/auth/logout";
const name = (page: Page) => page.getByLabel("Display name", { exact: false });
const save = (page: Page) =>
  page.getByRole("button", { name: "Save display name", exact: true });
const signout = (page: Page) =>
  page.getByRole("button", { name: "Sign out on this device", exact: true });
const ready = (account = ACCOUNT) => ({
  status: 200,
  contentType: "application/json",
  body: JSON.stringify({ state: "ready", account }),
});
const json = (state: string, status: number) => ({
  status,
  contentType: "application/json",
  body: JSON.stringify({ state }),
});
const errors: string[] = [];
test.beforeEach(async ({ page, context }) => {
  errors.length = 0;
  page.on("pageerror", (e) => errors.push(e.message));
  await context.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
});
test.afterEach(() => expect(errors).toEqual([]));
async function open(page: Page) {
  await page.goto("/account");
  await expect(save(page)).toBeEnabled();
}

test("account document contains no private data and only renders a verified mocked endpoint projection", async ({
  page,
  request,
}) => {
  const html = await request.get("/account");
  expect(html.status()).toBe(200);
  expect(html.headers()["cache-control"]).toContain("no-store");
  expect(html.headers()["referrer-policy"]).toBe("no-referrer");
  expect(await html.text()).not.toContain(ACCOUNT.email);
  await page.route(endpoint, (r) => r.fulfill(ready()));
  await open(page);
  await expect(page.getByText(ACCOUNT.email, { exact: true })).toBeVisible();
  await expect(
    page.getByText("Email confirmed", { exact: true }),
  ).toBeVisible();
  await expect(name(page)).toHaveValue(ACCOUNT.displayName);
  await expect(name(page)).toHaveAttribute("autocomplete", "nickname");
  await expect(
    page.getByText("Local demonstration.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.locator(
      'input[name="id"],input[name="email"],input[name="avatar_url"],a[href*="admin"],a[href*="agency"]',
    ),
  ).toHaveCount(0);
});
for (const [state, status, heading] of [
  ["anonymous", 401, "Sign in to view your account"],
  ["invalid_session", 401, "Your session is no longer valid"],
  ["unconfirmed", 403, "Email confirmation is needed"],
  ["missing", 404, "Your profile is not available"],
  ["unavailable", 503, "Your account could not be verified"],
] as const)
  test(`${state} account state exposes no private identity or editable profile`, async ({
    page,
  }) => {
    await page.route(endpoint, (r) => r.fulfill(json(state, status)));
    await page.goto("/account");
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    await expect(name(page)).toHaveCount(0);
    expect(await page.content()).not.toContain(ACCOUNT.email);
    if (state === "anonymous") await expect(signout(page)).toHaveCount(0);
    else await expect(signout(page)).toBeEnabled();
  });
test("Unicode saves use only display name and optimistic concurrency markers with accessible feedback", async ({
  page,
}) => {
  await page.route(endpoint, (r) => r.fulfill(ready()));
  let calls = 0;
  const next = {
    ...ACCOUNT,
    displayName: "  हिमालय यात्रा 🏔  ",
    updatedAt: "2026-10-22T12:01:00Z",
    revision: "b".repeat(64),
  };
  await page.route(profile, (r) => {
    calls++;
    expect(r.request().postDataJSON()).toEqual({
      displayName: next.displayName,
      expectedUpdatedAt: ACCOUNT.updatedAt,
      revision: ACCOUNT.revision,
    });
    return r.fulfill(ready(next));
  });
  await open(page);
  await name(page).fill(next.displayName);
  await save(page).click();
  await expect(
    page.getByText("Display name saved.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("status").filter({ hasText: "Display name saved." }),
  ).toBeFocused();
  expect(calls).toBe(1);
  await expect(name(page)).toHaveValue(next.displayName);
});
test("100 Unicode code points are accepted and 101 are rejected without a write", async ({
  page,
}) => {
  await page.route(endpoint, (r) => r.fulfill(ready()));
  let calls = 0;
  await page.route(profile, (r) => {
    calls++;
    return r.fulfill(ready({ ...ACCOUNT, displayName: "🏔".repeat(100) }));
  });
  await open(page);
  await name(page).fill("अ".repeat(101));
  await save(page).click();
  await expect(name(page)).toHaveAttribute("aria-invalid", "true");
  await expect(name(page)).toBeFocused();
  expect(calls).toBe(0);
  await expect(page.locator("#account-display-name-error")).toBeVisible();
  await name(page).fill("🏔".repeat(100));
  await save(page).click();
  await expect(
    page.getByText("Display name saved.", { exact: true }),
  ).toBeVisible();
  expect(calls).toBe(1);
});
test("display names are rendered as text and cannot create script or markup", async ({
  page,
}) => {
  const text = '<img src=x onerror="alert(1)">';
  await page.route(endpoint, (r) =>
    r.fulfill(ready({ ...ACCOUNT, displayName: text })),
  );
  await open(page);
  await expect(name(page)).toHaveValue(text);
  await expect(page.locator('img[src="x"],script[src="x"]')).toHaveCount(0);
});
test("conflicting profile updates hide stale values and require an explicit reload", async ({
  page,
}) => {
  let current = ACCOUNT;
  await page.route(endpoint, (r) => r.fulfill(ready(current)));
  await page.route(profile, (r) => {
    current = {
      ...ACCOUNT,
      displayName: "Updated elsewhere",
      revision: "c".repeat(64),
    };
    return r.fulfill(json("conflict", 409));
  });
  await open(page);
  await name(page).fill("My unsaved change");
  await save(page).click();
  await expect(
    page.getByRole("heading", { name: "Your profile changed" }),
  ).toBeVisible();
  await expect(name(page)).toHaveCount(0);
  expect(await page.content()).not.toContain(ACCOUNT.email);
  await page.getByRole("button", { name: "Reload account" }).click();
  await expect(name(page)).toHaveValue(current.displayName);
});
test("pending saves reject duplicate submissions", async ({ page }) => {
  await page.route(endpoint, (r) => r.fulfill(ready()));
  let calls = 0,
    release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(profile, async (r) => {
    calls++;
    await gate;
    await r.fulfill(ready({ ...ACCOUNT, displayName: "New name" }));
  });
  await open(page);
  await name(page).fill("New name");
  await page.locator("form").evaluate((form) => {
    (form as HTMLFormElement).requestSubmit();
    (form as HTMLFormElement).requestSubmit();
  });
  try {
    await expect(
      page.getByRole("button", { name: "Saving name…" }),
    ).toBeDisabled();
    await expect.poll(() => calls).toBe(1);
  } finally {
    release();
  }
  await expect(save(page)).toBeEnabled();
  expect(calls).toBe(1);
});
test("a lost save response is terminal and never automatically retried", async ({
  page,
}) => {
  await page.route(endpoint, (r) => r.fulfill(ready()));
  let calls = 0;
  await page.route(profile, (r) => {
    calls++;
    return r.abort("failed");
  });
  await open(page);
  await name(page).fill("Name");
  await save(page).click();
  await expect(
    page.getByRole("heading", { name: "Your account could not be verified" }),
  ).toBeVisible();
  await expect(name(page)).toHaveCount(0);
  expect(calls).toBe(1);
  expect(await page.content()).not.toContain(ACCOUNT.email);
});
for (const state of ["signed_out", "local_signed_out"] as const)
  test(`${state} acknowledgement navigates only to login and explains revocation status`, async ({
    page,
  }) => {
    await page.route(endpoint, (r) => r.fulfill(ready()));
    let calls = 0;
    await page.route(logout, (r) => {
      calls++;
      expect(r.request().postDataJSON()).toEqual({});
      return r.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ state, next: "/login" }),
      });
    });
    await open(page);
    await signout(page).click();
    await expect(page).toHaveURL("http://localhost:3126/login");
    await expect(
      page.getByText(
        state === "signed_out"
          ? "Signed out on this device."
          : "This browser's account session was cleared.",
        { exact: false },
      ),
    ).toBeVisible();
    expect(calls).toBe(1);
    await page.getByRole("link", { name: "Your account", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: "Account information is hidden" }),
    ).toBeVisible();
    expect(await page.content()).not.toContain(ACCOUNT.email);
  });
for (const outcome of ["network", "unsafe", "service"])
  test(`${outcome} logout result hides account information and cannot auto-retry`, async ({
    page,
  }) => {
    await page.route(endpoint, (r) => r.fulfill(ready()));
    let calls = 0;
    await page.route(logout, (r) => {
      calls++;
      return outcome === "network"
        ? r.abort("failed")
        : r.fulfill({
            status: outcome === "service" ? 503 : 200,
            contentType: "application/json",
            body: JSON.stringify({
              state: "signed_out",
              next: "https://evil.example",
            }),
          });
    });
    await open(page);
    await signout(page).click();
    await expect(
      page.getByRole("heading", { name: "Sign-out could not be confirmed" }),
    ).toBeVisible();
    await expect(signout(page)).toBeDisabled();
    expect(calls).toBe(1);
    expect(await page.content()).not.toContain(ACCOUNT.email);
    await expect(page).toHaveURL("http://localhost:3126/account");
  });
test("logout pending state rejects repeated clicks", async ({ page }) => {
  await page.route(endpoint, (r) => r.fulfill(ready()));
  let calls = 0,
    release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(logout, async (r) => {
    calls++;
    await gate;
    await r.fulfill({
      status: 200,
      contentType: "application/json",
      body: '{"state":"signed_out","next":"/login"}',
    });
  });
  await open(page);
  await signout(page).evaluate((button) => {
    (button as HTMLButtonElement).click();
    (button as HTMLButtonElement).click();
  });
  try {
    await expect(
      page.getByRole("heading", { name: "Signing out on this device" }),
    ).toBeVisible();
    await expect.poll(() => calls).toBe(1);
    for (const state of ["hidden", "visible"]) {
      await page.evaluate((value) => {
        Object.defineProperty(document, "visibilityState", {
          configurable: true,
          value,
        });
        document.dispatchEvent(new Event("visibilitychange"));
      }, state);
      await expect(
        page.getByRole("heading", {
          name: "Signing out on this device",
          exact: true,
        }),
      ).toBeVisible();
      await expect(signout(page)).toBeDisabled();
    }
  } finally {
    release();
  }
  await expect(page).toHaveURL("http://localhost:3126/login");
  expect(calls).toBe(1);
});
test("sign-out in a second tab immediately hides private account information", async ({
  page,
  context,
}) => {
  await context.route(endpoint, (r) => r.fulfill(ready()));
  await context.route(logout, (r) =>
    r.fulfill({
      status: 200,
      contentType: "application/json",
      body: '{"state":"local_signed_out","next":"/login"}',
    }),
  );
  await test.step("Open first account", () => open(page), { timeout: 5000 });
  const other = await context.newPage();
  await test.step("Open second account", () => open(other), { timeout: 5000 });
  await test.step(
    "Request second-tab logout",
    () => signout(other).click({ noWaitAfter: true }),
    { timeout: 5000 },
  );
  await test.step(
    "Hide first-tab identity",
    async () => {
      await expect(
        page.getByRole("heading", { name: "Account information is hidden" }),
      ).toBeVisible();
      await expect(page.getByText(ACCOUNT.email, { exact: true })).toHaveCount(
        0,
      );
      await expect(name(page)).toHaveCount(0);
    },
    { timeout: 5000 },
  );
  await expect(other).toHaveURL("http://localhost:3126/login");
  await page.evaluate(() => {
    for (const state of ["hidden", "visible"]) {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        value: state,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }
  });
  await expect(
    page.getByRole("heading", {
      name: "Account information is hidden",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator('[role="status"][aria-busy]')).toHaveAttribute(
    "aria-busy",
    "false",
  );
  await expect(name(page)).toHaveCount(0);
});

test("stored signed-out tabs stay signed out through visibility and history events without reading identity", async ({
  page,
}) => {
  let reads = 0;
  await page.addInitScript(
    (key) =>
      localStorage.setItem(
        key,
        JSON.stringify({ type: "local_signed_out", nonce: "INERT_SIGNOUT" }),
      ),
    ACCOUNT_EVENT_KEY,
  );
  await page.route(endpoint, (r) => {
    reads++;
    return r.fulfill(ready());
  });
  await page.goto("/account");
  const heading = page.getByRole("heading", {
    name: "Account information is hidden",
    exact: true,
  });
  await expect(heading).toBeVisible();
  for (const state of ["hidden", "visible", "hidden", "visible"]) {
    await page.evaluate((value) => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        value,
      });
      document.dispatchEvent(new Event("visibilitychange"));
      window.dispatchEvent(
        new PageTransitionEvent("pageshow", { persisted: true }),
      );
      window.dispatchEvent(new Event("focus"));
    }, state);
    await expect(heading).toBeVisible();
    await expect(page.locator('[role="status"][aria-busy]')).toHaveAttribute(
      "aria-busy",
      "false",
    );
  }
  expect(reads).toBe(0);
  await expect(name(page)).toHaveCount(0);
  expect(await page.content()).not.toContain(ACCOUNT.email);
});

test("uncertain logout survives hidden and visible transitions without reloading private data or retrying", async ({
  page,
}) => {
  let calls = 0,
    reads = 0;
  await page.route(endpoint, (r) => {
    reads++;
    return r.fulfill(ready());
  });
  await page.route(logout, (r) => {
    calls++;
    return r.abort("failed");
  });
  await open(page);
  await signout(page).click();
  const heading = page.getByRole("heading", {
    name: "Sign-out could not be confirmed",
    exact: true,
  });
  await expect(heading).toBeVisible();
  const before = reads;
  for (const state of ["hidden", "visible", "hidden", "visible"]) {
    await page.evaluate((value) => {
      Object.defineProperty(document, "visibilityState", {
        configurable: true,
        value,
      });
      document.dispatchEvent(new Event("visibilitychange"));
    }, state);
    await expect(heading).toBeVisible();
    await expect(page.locator('[role="status"][aria-busy]')).toHaveAttribute(
      "aria-busy",
      "false",
    );
    await expect(signout(page)).toBeDisabled();
  }
  expect(calls).toBe(1);
  expect(reads).toBe(before);
  await expect(name(page)).toHaveCount(0);
  expect(await page.content()).not.toContain(ACCOUNT.email);

  await page.screenshot({
    path: test
      .info()
      .outputPath("auth-turn4ha/screenshots/account-uncertain-return.png"),
    fullPage: true,
  });
});
test("a genuine login event resets tab coordination without broadening redirect targets", async ({
  page,
  context,
}) => {
  let current = ACCOUNT;
  await context.route(endpoint, (r) => r.fulfill(ready(current)));
  await open(page);
  const other = await context.newPage();
  await other.route("**/auth/login", (r) => {
    current = {
      ...ACCOUNT,
      email: "another@example.invalid",
      displayName: "Another traveler",
      revision: "d".repeat(64),
    };
    return r.fulfill({
      status: 200,
      contentType: "application/json",
      body: '{"state":"signed_in","next":"/packages"}',
    });
  });
  await other.goto("/login?next=/packages");
  await other
    .getByLabel("Email address", { exact: false })
    .fill("another@example.invalid");
  await other.getByLabel("Password", { exact: false }).fill("INERT_password");
  await other.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(other).toHaveURL("http://localhost:3126/packages");
  await expect(page.getByText(current.email, { exact: true })).toBeVisible();
  expect(await page.content()).not.toContain(ACCOUNT.email);
  expect(
    await page.evaluate((key) => localStorage.getItem(key), ACCOUNT_EVENT_KEY),
  ).toBeNull();
});
test("BFCache/pageshow and failed foreground revalidation hide previous identity", async ({
  page,
}) => {
  let valid = true;
  await page.route(endpoint, (r) =>
    r.fulfill(valid ? ready() : json("invalid_session", 401)),
  );
  await open(page);
  valid = false;
  await page.evaluate(() =>
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true }),
    ),
  );
  await expect(
    page.getByRole("heading", { name: "Your session is no longer valid" }),
  ).toBeVisible();
  expect(await page.content()).not.toContain(ACCOUNT.email);
});
test("browser back navigation reverifies rather than restoring previous private data", async ({
  page,
}) => {
  let valid = true;
  await page.route(endpoint, (r) =>
    r.fulfill(valid ? ready() : json("anonymous", 401)),
  );
  await open(page);
  await page.getByRole("link", { name: "Back to sign in" }).click();
  await expect(page).toHaveURL("http://localhost:3126/login");
  valid = false;
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "Sign in to view your account" }),
  ).toBeVisible();
  expect(await page.content()).not.toContain(ACCOUNT.email);
});

test("hidden tabs discard private drafts and verify again before returning", async ({
  page,
}) => {
  let valid = true;
  await page.route(endpoint, (r) =>
    r.fulfill(valid ? ready() : json("invalid_session", 401)),
  );
  await open(page);
  await name(page).fill("Private unsaved draft");
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(name(page)).toHaveCount(0);
  expect(await page.content()).not.toContain(ACCOUNT.email);
  valid = false;
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(
    page.getByRole("heading", { name: "Your session is no longer valid" }),
  ).toBeVisible();
  expect(await page.content()).not.toContain("Private unsaved draft");
  expect(await page.content()).not.toContain(ACCOUNT.email);
});

test("late save acknowledgements cannot restore private information after logout", async ({
  page,
}) => {
  await page.route(endpoint, (r) => r.fulfill(ready()));
  let release!: () => void,
    calls = 0;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(profile, async (r) => {
    calls++;
    await gate;
    try {
      await r.fulfill(ready({ ...ACCOUNT, displayName: "Late saved name" }));
    } catch {
      /* The old request was intentionally aborted. */
    }
  });
  await page.route(logout, (r) => r.abort("failed"));
  await open(page);
  await name(page).fill("Late saved name");
  await save(page).click();
  await expect.poll(() => calls).toBe(1);
  try {
    await signout(page).click();
    await expect(
      page.getByRole("heading", { name: "Sign-out could not be confirmed" }),
    ).toBeVisible();
  } finally {
    release();
  }
  await expect(name(page)).toHaveCount(0);
  expect(await page.content()).not.toContain(ACCOUNT.email);
  expect(await page.content()).not.toContain("Late saved name");
  expect(calls).toBe(1);
});
test("late account responses cannot restore private UI after an uncertain logout", async ({
  page,
}) => {
  let reads = 0,
    release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route(endpoint, async (r) => {
    reads++;
    if (reads > 1) await gate;
    try {
      await r.fulfill(ready());
    } catch {
      /* The old request was intentionally aborted. */
    }
  });
  await page.route(logout, (r) => r.abort("failed"));
  await open(page);
  await page.evaluate(() =>
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true }),
    ),
  );
  await expect.poll(() => reads).toBeGreaterThan(1);
  await signout(page).click();
  await expect(
    page.getByRole("heading", { name: "Sign-out could not be confirmed" }),
  ).toBeVisible();
  release();
  await expect(name(page)).toHaveCount(0);
  expect(await page.content()).not.toContain(ACCOUNT.email);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Account information is hidden" }),
  ).toBeVisible();
  expect(await page.content()).not.toContain(ACCOUNT.email);
});
test("keyboard profile editing and logout controls remain predictable", async ({
  page,
}) => {
  await page.route(endpoint, (r) => r.fulfill(ready()));
  await open(page);
  await name(page).focus();
  await page.keyboard.press("Tab");
  await expect(save(page)).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Back to sign in" }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(signout(page)).toBeFocused();
});
test("local rejection paths preserve privacy and do not enable hosted operations", async ({
  request,
}) => {
  const absent = await request.get("/auth/account");
  expect(absent.status()).toBe(401);
  const held = await request.get("/auth/account", {
    headers: { cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT_SESSION" },
  });
  expect(held.status()).toBe(503);
  expect(held.headers()["cache-control"]).toContain("no-store");
  for (const path of ["/auth/logout", "/auth/account/profile"]) {
    expect((await request.get(path)).status()).toBe(405);
    const response = await request.post(path, {
      headers: { origin: "https://evil.example" },
      data: {},
    });
    expect(response.status()).toBe(403);
    expect(response.headers()["set-cookie"]).toBeUndefined();
  }
  const scrub = await request.get(
    "/account?email=INERT_PRIVATE&next=//evil.example",
    { maxRedirects: 0 },
  );
  expect(scrub.status()).toBe(303);
  expect(scrub.headers().location).toBe("https://ghumnenp.vercel.app/account");
});
test("without JavaScript the account page reveals no private content and offers no working mutation", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  await context.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
  const page = await context.newPage();
  await page.goto("http://localhost:3126/account");
  await expect(
    page.getByText("Enable JavaScript to verify and manage your account.", {
      exact: false,
    }),
  ).toBeVisible();
  await expect(signout(page)).toBeDisabled();
  await expect(name(page)).toHaveCount(0);
  expect(await page.content()).not.toContain(ACCOUNT.email);
  await context.close();
});
for (const width of [320, 375, 768, 1440])
  test(`account is accessible and reflows at ${width}px and 200% text`, async ({
    page,
  }) => {
    await page.route(endpoint, (r) => r.fulfill(ready()));
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await open(page);
    for (const size of ["100%", "200%"]) {
      await page.evaluate((value) => {
        document.documentElement.style.fontSize = value;
      }, size);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
      for (const control of [name(page), save(page), signout(page)])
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
    await page.goto("/login");
    await open(page);
    await page.evaluate(() => document.fonts.ready);

    await page.screenshot({
      path: test
        .info()
        .outputPath(`auth-turn4ha/screenshots/account-${width}.png`),
      fullPage: true,
    });
  });
