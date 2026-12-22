import {
  installFocusDiagnostic,
  recordFocusDiagnostic,
} from "./helpers/focus-diagnostic";
import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// Inert credentials, explicitly mock policy and intercepted browser responses.
// The isolated server independently blocks outbound fetch and HTTP operations.
const EMAIL = "traveler@example.invalid",
  PASSWORD = "  INERT_recovery_123  ",
  TOKEN = "INERT_RECOVERY_BROWSER_" + "a".repeat(48);
const link = `/reset-password#token_hash=${TOKEN}&type=recovery`;
const requestEndpoint = "**/auth/recovery/request",
  resetEndpoint = "**/auth/recovery/reset";
const email = (page: Page) =>
  page.getByLabel("Email address", { exact: false });
const password = (page: Page) => page.locator("#reset-password");
const confirmation = (page: Page) =>
  page.getByLabel("Confirm new password", { exact: false });
const requestButton = (page: Page) =>
  page.getByRole("button", { name: "Request recovery link", exact: true });
const resetButton = (page: Page) =>
  page.getByRole("button", { name: "Reset password", exact: true });
const problems = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  const messages: string[] = [];
  problems.set(page, messages);
  page.on("pageerror", (error) => messages.push(error.message));
  page.on("console", (message) => {
    if ([TOKEN, PASSWORD].some((value) => message.text().includes(value)))
      messages.push("Inert sensitive value logged");
  });
  await page.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
});
test.afterEach(({ page }) => expect(problems.get(page)).toEqual([]));
async function fillRequest(page: Page) {
  await page.goto("/forgot-password");
  await expect(requestButton(page)).toBeEnabled();
  await email(page).fill(EMAIL);
}
async function fillReset(page: Page) {
  await page.goto(link);
  await expect(resetButton(page)).toBeEnabled();
  await password(page).fill(PASSWORD);
  await confirmation(page).fill(PASSWORD);
}
const json = (state: string, status = 200) => ({
  status,
  contentType: "application/json",
  body: JSON.stringify({ state }),
});

test("forgot password has branded accessible fields, private GET and a sign-in link", async ({
  page,
}) => {
  const response = await page.goto("/forgot-password");
  await expect(requestButton(page)).toBeEnabled();
  expect(response?.headers()["cache-control"]).toContain("no-store");
  expect(response?.headers()["referrer-policy"]).toBe("no-referrer");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Find your way back",
  );
  await expect(email(page)).toHaveAttribute("autocomplete", "email");
  await expect(email(page)).toHaveAttribute("type", "email");
  await expect(
    page.getByText("Local demonstration only.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Back to sign in" }),
  ).toHaveAttribute("href", "/login");
});
for (const account of ["existing", "nonexistent"])
  test(`${account} account recovery renders the same conditional notice without displaying email`, async ({
    page,
  }) => {
    let calls = 0;
    await page.route(requestEndpoint, (r) => {
      calls++;
      expect(r.request().postDataJSON()).toEqual({ email: EMAIL });
      return r.fulfill(json("check_email"));
    });
    await fillRequest(page);
    await requestButton(page).click();
    await expect(
      page.getByRole("heading", { name: "Check your email" }),
    ).toBeVisible();
    await expect(
      page.getByText("If an eligible account matches", { exact: false }),
    ).toBeVisible();
    await expect(
      page.locator('[role="status"]').filter({
        has: page.getByRole("heading", { name: "Check your email" }),
      }),
    ).toBeFocused();
    expect(await page.content()).not.toContain(EMAIL);
    expect(calls).toBe(1);
    await expect(requestButton(page)).toHaveCount(0);
  });
test("invalid recovery email is associated with its error and never sent", async ({
  page,
}) => {
  let calls = 0;
  await page.route(requestEndpoint, (r) => {
    calls++;
    return r.abort();
  });
  await fillRequest(page);
  await email(page).fill("bad-email");
  await requestButton(page).click();
  await expect(email(page)).toBeFocused();
  await expect(email(page)).toHaveAttribute("aria-invalid", "true");
  await expect(email(page)).toHaveAttribute(
    "aria-describedby",
    "recovery-email-error",
  );
  await expect(page.locator("#recovery-email-error")).toBeVisible();
  expect(calls).toBe(0);
});
for (const flow of ["request", "reset"])
  test(`${flow} pending state prevents rapid duplicate submissions`, async ({
    page,
  }) => {
    let calls = 0,
      release!: () => void;
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(
      flow === "request" ? requestEndpoint : resetEndpoint,
      async (r) => {
        calls++;
        await gate;
        await r.fulfill(json(flow === "request" ? "check_email" : "updated"));
      },
    );
    if (flow === "request") await fillRequest(page);
    else await fillReset(page);
    await page.locator("form").evaluate((form) => {
      (form as HTMLFormElement).requestSubmit();
      (form as HTMLFormElement).requestSubmit();
    });
    try {
      await expect(page.locator("form")).toHaveAttribute("aria-busy", "true");
      await expect(
        page.getByRole("button", {
          name:
            flow === "request" ? "Requesting recovery…" : "Resetting password…",
        }),
      ).toBeDisabled();
      await expect.poll(() => calls).toBe(1);
    } finally {
      release();
    }
    await expect(
      page.getByRole("heading", {
        name: flow === "request" ? "Check your email" : "Password updated",
        exact: true,
      }),
    ).toBeVisible();
    await expect(page.locator("form")).toHaveCount(0);
    expect(calls).toBe(1);
  });
for (const flow of ["request", "reset"])
  for (const failure of ["service", "network", "malformed", "redirect"])
    test(`${flow} ${failure} outcome is terminal without a retry or unsafe navigation`, async ({
      page,
    }) => {
      let calls = 0;
      await page.route(
        flow === "request" ? requestEndpoint : resetEndpoint,
        (r) => {
          calls++;
          if (failure === "network") return r.abort("failed");
          if (failure === "redirect")
            return r.fulfill({
              status: 302,
              headers: { location: "https://evil.example" },
            });
          return r.fulfill(
            failure === "malformed"
              ? { status: 200, body: "invalid-json" }
              : json("unavailable", 503),
          );
        },
      );
      if (flow === "request") await fillRequest(page);
      else await fillReset(page);
      await (
        flow === "request" ? requestButton(page) : resetButton(page)
      ).click();
      await expect(
        page.getByRole("heading", {
          name:
            flow === "request"
              ? "Recovery request could not be confirmed"
              : "Password reset could not be confirmed",
        }),
      ).toBeVisible();
      await expect(
        page.getByText("Nothing will be retried automatically.", {
          exact: false,
        }),
      ).toBeVisible();
      expect(calls).toBe(1);
      await expect(page.locator("form")).toHaveCount(0);
      expect(await page.content()).not.toContain(PASSWORD);
      await expect(page).toHaveURL(
        `http://localhost:3126/${flow === "request" ? "forgot-password" : "reset-password"}`,
      );
    });
test("reset landing removes the fragment, does not consume on GET, and never serializes the token", async ({
  page,
}) => {
  const calls: string[] = [];
  page.on("request", (r) => calls.push(r.url()));
  const response = await page.goto(link);
  await expect(resetButton(page)).toBeEnabled();
  await expect(page).toHaveURL("http://localhost:3126/reset-password");
  expect(response?.headers()["referrer-policy"]).toBe("no-referrer");
  expect(
    calls.some((url) => url.includes(TOKEN) || url.includes("/auth/recovery")),
  ).toBe(false);
  expect(await page.content()).not.toContain(TOKEN);
  await expect(
    page.getByText("Your link will be verified when you submit.", {
      exact: false,
    }),
  ).toBeVisible();
  for (const input of [password(page), confirmation(page)]) {
    await expect(input).toHaveAttribute("autocomplete", "new-password");
    await expect(input).toHaveAttribute("type", "password");
  }
  expect(
    await page.evaluate(() => [localStorage.length, sessionStorage.length]),
  ).toEqual([0, 0]);
});
test("a normal login cookie without a recovery fragment cannot expose an editable reset form", async ({
  page,
  context,
}) => {
  await context.addCookies([
    {
      name: "sb-enyfguwoqhcprqeuhain-auth-token",
      value: "INERT_NORMAL_SESSION",
      domain: "localhost",
      path: "/",
    },
  ]);
  await page.goto("/reset-password");
  await expect(
    page.getByRole("heading", { name: "This recovery link is not valid" }),
  ).toBeVisible();
  await expect(resetButton(page)).toHaveCount(0);
});
test("malformed links, confirmation tokens, extra redirects and duplicate fields cannot authorize reset", async ({
  page,
}) => {
  for (const fragment of [
    "#token_hash=short&type=recovery",
    "#access_token=INERT_NORMAL&refresh_token=INERT_REFRESH&type=recovery",
    `#token_hash=${TOKEN}&type=email`,
    `#token_hash=${TOKEN}&type=recovery&next=//evil.example`,
    `#token_hash=${TOKEN}&type=recovery&type=recovery`,
  ]) {
    await page.goto("/reset-password" + fragment);
    // Each clean navigation starts a fresh document before another fragment.
    await expect(
      page.getByRole("heading", { name: "This recovery link is not valid" }),
    ).toBeVisible();
    await expect(page).toHaveURL("http://localhost:3126/reset-password");
    await expect(resetButton(page)).toHaveCount(0);
    await page.goto("/forgot-password");
  }
});
for (const outcome of ["invalid", "expired", "used"])
  test(`${outcome} recovery response clears the form and offers a manual recovery path`, async ({
    page,
  }) => {
    await page.route(resetEndpoint, (r) =>
      r.fulfill(
        json(
          outcome === "invalid" ? "invalid" : "expired",
          outcome === "invalid" ? 400 : 410,
        ),
      ),
    );
    await fillReset(page);
    await resetButton(page).click();
    await expect(
      page.getByRole("heading", {
        name:
          outcome === "invalid"
            ? "This recovery link is not valid"
            : "This recovery link has expired or was already used",
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Request a new link" }),
    ).toHaveAttribute("href", "/forgot-password");
    await expect(page.locator("form")).toHaveCount(0);
    expect(await page.content()).not.toContain(TOKEN);
  });
test("weak mock password and mismatch focus associated fields before consuming the token", async ({
  page,
}) => {
  let calls = 0;
  await page.route(resetEndpoint, (r) => {
    calls++;
    return r.abort();
  });
  await fillReset(page);
  await password(page).fill("short");
  await confirmation(page).fill("different");
  await resetButton(page).click();
  await expect(password(page)).toBeFocused();
  await expect(password(page)).toHaveAttribute("aria-invalid", "true");
  await password(page).fill(PASSWORD);
  await resetButton(page).click();
  await expect(confirmation(page)).toBeFocused();
  await expect(confirmation(page)).toHaveAttribute(
    "aria-describedby",
    "reset-confirm-password-error",
  );
  expect(calls).toBe(0);
});
test("keyboard visibility controls preserve password values and a successful update links to login without a session", async ({
  page,
}) => {
  let calls = 0;
  await page.route(resetEndpoint, (r) => {
    calls++;
    expect(r.request().postDataJSON()).toEqual({
      token_hash: TOKEN,
      type: "recovery",
      password: PASSWORD,
      confirmPassword: PASSWORD,
    });
    return r.fulfill(json("updated"));
  });
  await fillReset(page);
  await password(page).focus();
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
  await expect(confirmation(page)).toHaveValue(PASSWORD);
  await expect(confirmation(page)).toHaveAttribute("type", "text");
  await page.keyboard.press("Tab");
  await expect(resetButton(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Password updated", exact: true }),
  ).toBeVisible();
  await expect(
    page.locator('[role="status"]').filter({
      has: page.getByRole("heading", {
        name: "Password updated",
        exact: true,
      }),
    }),
  ).toBeFocused();
  await expect(
    page.getByRole("link", { name: "Back to sign in" }),
  ).toHaveAttribute("href", "/login");
  expect(await page.context().cookies()).toEqual([]);
  expect(await page.content()).not.toContain(PASSWORD);
  expect(await page.content()).not.toContain(TOKEN);
  expect(calls).toBe(1);

  await page.screenshot({
    path: test.info().outputPath("auth-turn4c/screenshots/reset-success.png"),
    fullPage: true,
  });
});
test("refresh cannot recover a scrubbed token or automatically repeat an update", async ({
  page,
}) => {
  await fillReset(page);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "This recovery link is not valid" }),
  ).toBeVisible();
  await expect(resetButton(page)).toHaveCount(0);
});
test("local rejection paths remove token/query redirects and skip prior-session refresh without any hosted operation", async ({
  request,
}) => {
  for (const path of ["/forgot-password", "/reset-password"]) {
    for (const query of [
      "token_hash=INERT_PRIVATE",
      "access_token=INERT_PRIVATE",
      "next=//evil.example",
    ]) {
      const response = await request.get(path + "?" + query, {
        maxRedirects: 0,
      });
      expect(response.status()).toBe(303);
      expect(response.headers().location).toBe(
        "https://ghumnenp.vercel.app" + path,
      );
      expect(await response.text()).not.toContain("INERT_PRIVATE");
    }
    const page = await request.get(path, {
      headers: { cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT_OLD" },
    });
    expect(page.status()).toBe(200);
    expect(page.headers()["set-cookie"]).toBeUndefined();
    expect(page.headers()["cache-control"]).toContain("no-store");
  }
  for (const path of ["/auth/recovery/request", "/auth/recovery/reset"]) {
    expect((await request.get(path)).status()).toBe(405);
    const result = await request.post(path, {
      headers: { origin: "https://evil.example" },
      data: { password: PASSWORD },
    });
    expect(result.status()).toBe(403);
    expect(result.headers()["set-cookie"]).toBeUndefined();
  }
});
test("without JavaScript no recovery request or password update can submit", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.route("**/*", (r) =>
    ["localhost", "127.0.0.1"].includes(new URL(r.request().url()).hostname)
      ? r.continue()
      : r.abort(),
  );
  await page.goto("http://localhost:3126/forgot-password");
  await expect(requestButton(page)).toBeDisabled();
  await expect(
    page.getByText("Enable JavaScript to use this recovery form.", {
      exact: false,
    }),
  ).toBeVisible();
  await page.goto("http://localhost:3126" + link);
  await expect(resetButton(page)).toHaveCount(0);
  await expect(
    page.getByText("Enable JavaScript to read your recovery link.", {
      exact: false,
    }),
  ).toBeVisible();
  expect(await page.content()).not.toContain(TOKEN);
  await context.close();
});
for (const width of [320, 375, 768, 1440])
  test(`recovery screens reflow with 44px controls and pass axe at ${width}px with 200% text`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const flow of ["forgot", "reset"]) {
      await page.goto(flow === "forgot" ? "/forgot-password" : link);
      await expect(
        flow === "forgot" ? requestButton(page) : resetButton(page),
      ).toBeEnabled();
      for (const size of ["100%", "200%"]) {
        await page.evaluate((value) => {
          document.documentElement.style.fontSize = value;
        }, size);
        expect(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        ).toBe(true);
        const controls =
          flow === "forgot"
            ? [email(page), requestButton(page)]
            : [
                password(page),
                confirmation(page),
                resetButton(page),
                page.getByRole("button", {
                  name: "Show password",
                  exact: true,
                }),
                page.getByRole("button", {
                  name: "Show confirmation password",
                }),
              ];
        for (const control of controls)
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
      // Leave reset before reusing a fragment so a fresh document captures it.
      await page.goto("/login");
      await page.goto(flow === "forgot" ? "/forgot-password" : link);
      await expect(
        flow === "forgot" ? requestButton(page) : resetButton(page),
      ).toBeEnabled();
      await page.evaluate(() => document.fonts.ready);

      await page.screenshot({
        path: test
          .info()
          .outputPath(`auth-turn4c/screenshots/${flow}-${width}.png`),
        fullPage: true,
      });
    }
  });

test.beforeEach(async ({ page }) => installFocusDiagnostic(page));
test.afterEach(async ({ page }, info) => recordFocusDiagnostic(page, info));
