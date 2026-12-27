import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import {
  account,
  control,
  cookieFixture,
  COOKIE,
  EMAIL,
  FENCE,
  INERT_PASSWORD,
  login,
  mail,
  ORIGIN,
  OTHER,
  outcome,
  post,
  seed,
  sessionCookies,
  snapshot,
  uiLogin,
  waitBarrier,
} from "./helpers";

// No application-response synthesis, SDK replacement or synthetic success response.
// The canonical HTTPS origin is CONNECT-tunneled to the loopback Next server.
const diagnostics = new WeakMap<
  import("@playwright/test").BrowserContext,
  { privateLog: boolean; pageErrors: number; externalRequests: number }
>();
test.beforeEach(async ({ context, page }) => {
  await control("reset");
  const observed = { privateLog: false, pageErrors: 0, externalRequests: 0 };
  diagnostics.set(context, observed);
  await context.route("**/*", (route) => {
    if (new URL(route.request().url()).origin === ORIGIN)
      return route.continue();
    observed.externalRequests++;
    return route.abort();
  });
  const monitor = (tab: import("@playwright/test").Page) => {
    tab.on("pageerror", () => {
      observed.pageErrors++;
    });
    tab.on("console", (message) => {
      if (
        [
          INERT_PASSWORD,
          "INERT_PRIVATE_",
          "INERT_REFRESH_",
          "INERT_email_",
          "INERT_recovery_",
          "eyJhbGciOiJIUzI1Ni",
        ].some((marker) => message.text().includes(marker))
      )
        observed.privateLog = true;
    });
  };
  monitor(page);
  context.on("page", monitor);
});
test.afterEach(async ({ context }) => {
  expect(diagnostics.get(context)).toEqual({
    privateLog: false,
    pageErrors: 0,
    externalRequests: 0,
  });
  await control("release");
});

test("A: signup → conditional email notice → explicit confirmation → session → self account", async ({
  page,
  context,
}) => {
  await page.goto("/signup");
  await page.locator('input[name="email"]').fill(EMAIL);
  await page.locator('input[name="password"]').fill(INERT_PASSWORD);
  await page.locator('input[name="confirmPassword"]').fill(INERT_PASSWORD);
  await page
    .getByRole("button", { name: "Create traveler account", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Check your email" }),
  ).toBeVisible();
  expect((await snapshot()).users.map((u) => u.confirmed)).toEqual([false]);
  expect((await sessionCookies(context)).length).toBe(0);
  const otp = await mail();
  await page.goto(`/auth/confirm#token_hash=${otp.token_hash}&type=email`);
  await expect(page).toHaveURL(ORIGIN + "/auth/confirm");
  expect(
    (await snapshot()).events.filter((e) => e.operation.endsWith("/verify"))
      .length,
  ).toBe(0);
  await page
    .getByRole("button", { name: "Confirm email", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Your email is confirmed" }),
  ).toBeVisible();
  await expect(
    page.getByText("Another sign-in is not needed here.", { exact: false }),
  ).toBeVisible();
  expect((await sessionCookies(context)).length).toBeGreaterThan(0);
  const continuation = page.getByRole("link", {
    name: "Continue exploring",
    exact: true,
  });
  await expect(continuation).toHaveAttribute("href", "/packages");
  await continuation.click();
  await expect(page).toHaveURL(ORIGIN + "/packages");
  await expect(
    page.getByRole("heading", {
      name: "A marketplace taking shape",
      exact: true,
    }),
  ).toBeVisible();
  await expect(page.locator("[data-package-card]")).toHaveCount(0);
  await page
    .getByRole("navigation", { name: "Primary", exact: true })
    .getByRole("link", { name: "Account", exact: true })
    .click();
  await expect(page.getByText(EMAIL, { exact: true })).toBeVisible();
  expect((await account(context)).email).toBe(EMAIL);
  const s = await snapshot();
  expect(s.users[0]?.confirmed).toBe(true);
  expect(s.events.some((e) => e.operation === "GET /auth/v1/user")).toBe(true);
  expect(
    s.events.some(
      (e) =>
        e.operation === "GET /rest/v1/profiles" && e.userId === s.users[0]?.id,
    ),
  ).toBe(true);
});

for (const destination of ["/", "/packages"])
  test(`password login reaches its allowed destination ${destination} without a missing route`, async ({
    page,
    context,
  }) => {
    await seed();
    await page.goto("/login?next=" + encodeURIComponent(destination));
    await page
      .getByRole("textbox", { name: "Email address", exact: true })
      .fill(EMAIL);
    await page.locator('input[name="password"]').fill(INERT_PASSWORD);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await expect(page).toHaveURL(ORIGIN + destination);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      destination === "/"
        ? "Your next story starts in Nepal."
        : "Find your next Nepal journey",
    );
    expect((await account(context)).email).toBe(EMAIL);
    await expect(page.locator("[data-package-card]")).toHaveCount(0);
  });

test("B: login → account → display-name update → logout → private-data denial", async ({
  page,
  context,
}) => {
  await seed();
  await uiLogin(page);
  await page.goto("/account");
  await page.getByLabel("Display name").fill("Isolated Nepal traveler");
  await page
    .getByRole("button", { name: "Save display name", exact: true })
    .click();
  await expect(
    page.getByText("Display name saved.", { exact: true }),
  ).toBeVisible();
  expect((await account(context)).displayName).toBe("Isolated Nepal traveler");
  await page
    .getByRole("button", { name: "Sign out on this device", exact: true })
    .click();
  await expect(page).toHaveURL(ORIGIN + "/login");
  expect((await sessionCookies(context)).length).toBe(0);
  expect(
    (await context.cookies()).some(
      (c) => c.name === FENCE && c.httpOnly && c.secure,
    ),
  ).toBe(true);
  await outcome(
    await context.request.get(ORIGIN + "/auth/account"),
    "anonymous",
    401,
  );
  await page.goto("/account");
  await expect(
    page.getByRole("heading", { name: "Account information is hidden" }),
  ).toBeVisible();
  expect((await page.content()).includes(EMAIL)).toBe(false);
});

test("C: request recovery → recovery fragment → reset → no implicit login → password login", async ({
  page,
  context,
}) => {
  await seed();
  await page.goto("/login");
  await page
    .getByRole("link", { name: "Forgot password?", exact: true })
    .click();
  await expect(page).toHaveURL(ORIGIN + "/forgot-password");
  await expect(
    page.getByRole("heading", { name: "Find your way back", exact: true }),
  ).toBeVisible();
  await page.locator('input[name="email"]').fill(EMAIL);
  await page
    .getByRole("button", { name: "Request recovery link", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Check your email" }),
  ).toBeVisible();
  const otp = await mail(EMAIL, "recovery");
  await page.goto(`/reset-password#token_hash=${otp.token_hash}&type=recovery`);
  await expect(page).toHaveURL(ORIGIN + "/reset-password");
  const newPassword = "Inert-replacement-password-456";
  await page.locator('input[name="password"]').fill(newPassword);
  await page.locator('input[name="confirmPassword"]').fill(newPassword);
  await page
    .getByRole("button", { name: "Reset password", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Password updated" }),
  ).toBeVisible();
  expect((await sessionCookies(context)).length).toBe(0);
  await outcome(
    await context.request.get(ORIGIN + "/auth/account"),
    "anonymous",
    401,
  );
  await outcome(
    await post(context.request, "/auth/recovery/reset", {
      ...otp,
      password: newPassword,
      confirmPassword: newPassword,
    }),
    "expired",
    410,
  );
  await outcome(
    await post(context.request, "/auth/login", {
      email: EMAIL,
      password: INERT_PASSWORD,
    }),
    "credentials",
    401,
  );
  await uiLogin(page, EMAIL, newPassword);
  expect((await account(context)).email).toBe(EMAIL);
});

test("independent users, owner-only projections and foreign optimistic revisions", async ({
  context,
  browser,
}) => {
  await seed();
  await seed(OTHER);
  const b = await browser.newContext({
    baseURL: ORIGIN,
    ignoreHTTPSErrors: true,
    proxy: { server: "http://127.0.0.1:3132" },
  });
  try {
    await login(context);
    await login(b, OTHER);
    const aProfile = await account(context),
      bProfile = await account(b);
    expect(aProfile.email).toBe(EMAIL);
    expect(bProfile.email).toBe(OTHER);
    await outcome(
      await post(context.request, "/auth/account/profile", {
        displayName: "Cross-user attempt",
        expectedUpdatedAt: bProfile.updatedAt,
        revision: bProfile.revision,
      }),
      "conflict",
      409,
    );
    expect((await account(b)).displayName).toBe("Isolated traveler");
    expect((await account(context)).displayName).toBe("Isolated traveler");
  } finally {
    await b.close();
  }
});

test("optimistic update detects a concurrent modification without overwriting it", async ({
  context,
}) => {
  await seed();
  await login(context);
  const old = await account(context);
  await control("configure", { email: EMAIL, change: "change-profile" });
  await outcome(
    await post(context.request, "/auth/account/profile", {
      displayName: "Stale write",
      expectedUpdatedAt: old.updatedAt,
      revision: old.revision,
    }),
    "conflict",
    409,
  );
  expect((await account(context)).displayName).toBe(
    "Changed by another request",
  );
  expect(
    (await snapshot()).events.some(
      (e) => e.operation === "PATCH /rest/v1/profiles",
    ),
  ).toBe(false);
});

test("missing profile remains missing and does not create a replacement", async ({
  context,
}) => {
  await seed();
  await login(context);
  await control("configure", { email: EMAIL, change: "missing-profile" });
  await outcome(
    await context.request.get(ORIGIN + "/auth/account"),
    "missing",
    404,
  );
  expect((await snapshot()).users[0]?.profile).toBeNull();
});

test("a profile change between the authorized read and conditional PATCH returns conflict", async ({
  context,
}) => {
  await seed();
  await login(context);
  const old = await account(context);
  await control("hold", { operation: "GET /rest/v1/profiles" });
  const pending = post(context.request, "/auth/account/profile", {
    displayName: "Racing write",
    expectedUpdatedAt: old.updatedAt,
    revision: old.revision,
  });
  await waitBarrier();
  await control("configure", { email: EMAIL, change: "change-profile" });
  await control("release");
  await outcome(await pending, "conflict", 409);
  expect(
    (await snapshot()).events.filter(
      (e) => e.operation === "PATCH /rest/v1/profiles",
    ).length,
  ).toBe(1);
  expect((await account(context)).displayName).toBe(
    "Changed by another request",
  );
});

for (const kind of ["outage", "drop-before"] as const)
  test(`failed identity verification (${kind}) cannot access profiles`, async ({
    context,
  }) => {
    await seed();
    await login(context);
    await control("fault", { operation: "GET /auth/v1/user", kind });
    await outcome(
      await context.request.get(ORIGIN + "/auth/account"),
      "unavailable",
      503,
    );
    const s = await snapshot();
    expect(s.events.some((e) => e.operation.includes("/profiles"))).toBe(false);
    expect(
      s.events.filter((e) => e.operation === "GET /auth/v1/user").length,
    ).toBe(1);
  });

test("wrong-owner provider projection is rejected by the real account DAL", async ({
  context,
}) => {
  await seed();
  await seed(OTHER);
  await login(context);
  await control("fault", {
    operation: "GET /rest/v1/profiles",
    kind: "wrong-profile",
  });
  const response = await context.request.get(ORIGIN + "/auth/account");
  await outcome(response, "unavailable", 503);
  expect((await response.text()).includes(OTHER)).toBe(false);
});

test("unconfirmed identities cannot log in or read their profile", async ({
  context,
}) => {
  await seed(EMAIL, false);
  await outcome(
    await post(context.request, "/auth/login", {
      email: EMAIL,
      password: INERT_PASSWORD,
    }),
    "credentials",
    401,
  );
  await cookieFixture(context);
  await outcome(
    await context.request.get(ORIGIN + "/auth/account"),
    "unconfirmed",
    403,
  );
  expect(
    (await snapshot()).events.some((e) => e.operation.includes("/profiles")),
  ).toBe(false);
});

test("anonymous and malformed sessions fail closed", async ({ context }) => {
  await outcome(
    await context.request.get(ORIGIN + "/auth/account"),
    "anonymous",
    401,
  );
  await context.addCookies([
    {
      name: COOKIE,
      value: "base64-MALFORMED",
      domain: "ghumnenp.vercel.app",
      path: "/",
      secure: true,
    },
  ]);
  await outcome(
    await context.request.get(ORIGIN + "/auth/account"),
    "invalid_session",
    401,
  );
  expect(
    (await snapshot()).events.some((e) => e.operation.includes("/profiles")),
  ).toBe(false);
});

test("cookie identity hints and client-supplied roles never select another user's profile", async ({
  context,
}) => {
  const a = await seed();
  const b = await seed(OTHER);
  const session = await control("session", { email: EMAIL });
  session.user = {
    id: b.id,
    email: OTHER,
    role: "admin",
    email_confirmed_at: "2026-01-01T00:00:00Z",
  };
  await context.addCookies([
    {
      name: COOKIE,
      value:
        "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url"),
      domain: "ghumnenp.vercel.app",
      path: "/",
      secure: true,
    },
  ]);
  expect((await account(context)).email).toBe(EMAIL);
  expect(
    (await snapshot()).events
      .filter((e) => e.operation.includes("/profiles"))
      .every((e) => e.userId === a.id),
  ).toBe(true);
  await outcome(
    await context.request.get(ORIGIN + "/auth/account?id=" + b.id),
    "invalid",
    400,
  );
  await outcome(
    await post(context.request, "/auth/signup", {
      email: "elevated@example.invalid",
      password: INERT_PASSWORD,
      confirmPassword: INERT_PASSWORD,
      user_metadata: { role: "admin" },
    }),
    "invalid",
    400,
  );
  expect((await snapshot()).users.length).toBe(2);
});

test("a forged access JWT fails getUser verification before any profile read", async ({
  context,
}) => {
  await seed();
  const b = await seed(OTHER);
  const session = await control<{
    access_token: string;
    [key: string]: unknown;
  }>("session", { email: EMAIL });
  const parts = session.access_token.split(".");
  const claims = JSON.parse(
    Buffer.from(parts[1]!, "base64url").toString("utf8"),
  );
  session.access_token =
    parts[0] +
    "." +
    Buffer.from(
      JSON.stringify({ ...claims, sub: b.id, role: "admin" }),
    ).toString("base64url") +
    ".INERT_FORGED_SIGNATURE";
  await context.addCookies([
    {
      name: COOKIE,
      value:
        "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url"),
      domain: "ghumnenp.vercel.app",
      path: "/",
      secure: true,
    },
  ]);
  await outcome(
    await context.request.get(ORIGIN + "/auth/account"),
    "invalid_session",
    401,
  );
  expect(
    (await snapshot()).events.some((e) => e.operation.includes("/profiles")),
  ).toBe(false);
});

test("account documents remain private, noindex and free of identity before browser verification", async ({
  context,
}) => {
  await seed();
  await login(context);
  const response = await context.request.get(ORIGIN + "/account");
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
  expect(response.headers()["referrer-policy"]).toBe("no-referrer");
  expect((await response.text()).includes(EMAIL)).toBe(false);
  const api = await context.request.get(ORIGIN + "/auth/account");
  expect(api.headers()["cache-control"]).toContain("no-store");
  expect(api.headers()["referrer-policy"]).toBe("no-referrer");
});

test("uncertain signup creates at most one modeled identity and never retries or sets a session", async ({
  context,
}) => {
  await control("fault", {
    operation: "POST /auth/v1/signup",
    kind: "drop-after",
  });
  await outcome(
    await post(context.request, "/auth/signup", {
      email: EMAIL,
      password: INERT_PASSWORD,
      confirmPassword: INERT_PASSWORD,
    }),
    "unavailable",
    503,
  );
  const s = await snapshot();
  expect(s.users.length).toBe(1);
  expect(s.events.filter((e) => e.operation.endsWith("/signup")).length).toBe(
    1,
  );
  expect((await sessionCookies(context)).length).toBe(0);
});

test("refresh outage is terminal for the request and exposes no profile", async ({
  context,
}) => {
  await seed();
  await cookieFixture(context, EMAIL, true);
  await control("fault", { operation: "POST /auth/v1/token", kind: "outage" });
  await outcome(
    await context.request.get(ORIGIN + "/auth/account"),
    "unavailable",
    503,
  );
  const s = await snapshot();
  expect(
    s.events.filter((e) => e.operation === "POST /auth/v1/token").length,
  ).toBe(1);
  expect(s.events.some((e) => e.operation.includes("/profiles"))).toBe(false);
});

test("expired session without usable refresh cannot access a profile", async ({
  context,
}) => {
  await seed();
  await cookieFixture(context, EMAIL, true, true);
  await outcome(
    await context.request.get(ORIGIN + "/auth/account"),
    "invalid_session",
    401,
  );
  const s = await snapshot();
  expect(
    s.events.filter((e) => e.operation === "POST /auth/v1/token").length,
  ).toBe(1);
  expect(s.events.some((e) => e.operation.includes("/profiles"))).toBe(false);
});

test("account refresh rotates cookies before its verified owner projection", async ({
  context,
}) => {
  await seed();
  await cookieFixture(context, EMAIL, true);
  const before = (await sessionCookies(context)).map((c) => c.value).join("");
  expect((await account(context)).email).toBe(EMAIL);
  const after = (await sessionCookies(context)).map((c) => c.value).join("");
  expect(after !== before).toBe(true);
  const s = await snapshot();
  expect(s.events.map((e) => e.operation)).toEqual([
    "POST /auth/v1/token",
    "GET /auth/v1/user",
    "GET /rest/v1/profiles",
  ]);
});

test("public session proxy refreshes cookies and preserves no-store", async ({
  context,
}) => {
  await seed();
  await cookieFixture(context, EMAIL, true);
  const before = (await sessionCookies(context)).map((c) => c.value).join("");
  const response = await context.request.get(ORIGIN + "/packages");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(
    (await sessionCookies(context)).map((c) => c.value).join("") !== before,
  ).toBe(true);
  expect((await account(context)).email).toBe(EMAIL);
});

test("chunked cookies are secure, host-only, replaced on login and deleted on logout", async ({
  context,
}) => {
  await seed(EMAIL, true, 10000);
  await seed(OTHER);
  await login(context);
  const chunks = await sessionCookies(context);
  expect(chunks.length).toBeGreaterThan(1);
  expect(
    chunks.every(
      (c) =>
        c.name.startsWith(COOKIE + ".") &&
        c.secure &&
        c.sameSite === "Lax" &&
        c.path === "/" &&
        c.domain === "ghumnenp.vercel.app",
    ),
  ).toBe(true);
  expect((await account(context)).email).toBe(EMAIL);
  const response = await login(context, OTHER);
  expect(response.headers()["set-cookie"]?.includes("Domain=")).toBe(false);
  const small = await sessionCookies(context);
  expect(small.map((c) => c.name)).toEqual([COOKIE]);
  expect((await account(context)).email).toBe(OTHER);
  await outcome(await post(context.request, "/auth/logout", {}), "signed_out");
  expect((await sessionCookies(context)).length).toBe(0);
  expect(
    (await context.cookies()).some(
      (c) => c.name === FENCE && c.httpOnly && c.secure,
    ),
  ).toBe(true);
});

for (const field of ["id", "role", "email", "user_metadata", "avatar_url"])
  test(`profile rejects unauthorized ${field} without a provider write`, async ({
    context,
  }) => {
    await seed();
    await login(context);
    const a = await account(context);
    await outcome(
      await post(context.request, "/auth/account/profile", {
        displayName: "Attempt",
        expectedUpdatedAt: a.updatedAt,
        revision: a.revision,
        [field]: "admin",
      }),
      "invalid",
      400,
    );
    expect(
      (await snapshot()).events.some((e) => e.operation.startsWith("PATCH")),
    ).toBe(false);
  });

for (const path of [
  "/auth/login",
  "/auth/signup",
  "/auth/confirm/verify",
  "/auth/recovery/request",
  "/auth/recovery/reset",
  "/auth/account/profile",
  "/auth/logout",
])
  test(`exact-Origin and CSRF guards at ${path}`, async ({ context }) => {
    for (const headers of [
      { Origin: "https://untrusted.example.invalid" },
      { Origin: "http://localhost:3000" },
      { Origin: "null" },
      { Origin: ORIGIN, "sec-fetch-site": "cross-site" },
    ])
      expect((await post(context.request, path, {}, headers)).status()).toBe(
        403,
      );
    const missing = await context.request.post(ORIGIN + path, { data: {} });
    expect(missing.status()).toBe(403);
    expect((await snapshot()).events.length).toBe(0);
  });

for (const next of [
  "https://untrusted.example.invalid",
  "//untrusted.example.invalid",
  "/account",
  "/packages?next=/account",
  "/%2f%2funtrusted",
])
  test(`unchanged redirect allowlist rejects ${next}`, async ({ context }) => {
    await seed();
    await outcome(
      await post(context.request, "/auth/login", {
        email: EMAIL,
        password: INERT_PASSWORD,
        next,
      }),
      "invalid",
      400,
    );
    await outcome(
      await post(context.request, "/auth/confirm/verify", {
        token_hash: "x".repeat(40),
        type: "email",
        next,
      }),
      "invalid",
      400,
    );
    expect((await snapshot()).events.length).toBe(0);
  });

test("confirmation and recovery token types cannot be interchanged or replayed", async ({
  context,
}) => {
  await outcome(
    await post(context.request, "/auth/signup", {
      email: EMAIL,
      password: INERT_PASSWORD,
      confirmPassword: INERT_PASSWORD,
    }),
    "check_email",
  );
  const email = await mail();
  await outcome(
    await post(context.request, "/auth/recovery/reset", {
      token_hash: email.token_hash,
      type: "recovery",
      password: INERT_PASSWORD,
      confirmPassword: INERT_PASSWORD,
    }),
    "invalid",
    400,
  );
  await outcome(
    await post(context.request, "/auth/confirm/verify", email),
    "confirmed",
  );
  await outcome(
    await post(context.request, "/auth/confirm/verify", email),
    "expired",
    410,
  );
  await post(context.request, "/auth/recovery/request", { email: EMAIL });
  const recovery = await mail(EMAIL, "recovery");
  await outcome(
    await post(context.request, "/auth/confirm/verify", {
      ...recovery,
      type: "email",
    }),
    "invalid",
    400,
  );
  // Existing browser login cookies are not a recovery credential.
  await outcome(
    await post(context.request, "/auth/recovery/reset", {
      token_hash: "not_a_real_token_".repeat(3),
      type: "recovery",
      password: INERT_PASSWORD,
      confirmPassword: INERT_PASSWORD,
    }),
    "invalid",
    400,
  );
  expect(
    (await snapshot()).events.filter((e) => e.operation === "PUT /auth/v1/user")
      .length,
  ).toBe(0);
});

test("expired recovery link cannot update a password", async ({ context }) => {
  await seed();
  await post(context.request, "/auth/recovery/request", { email: EMAIL });
  const otp = await mail(EMAIL, "recovery");
  await control("expire-otp", { token: otp.token_hash });
  await outcome(
    await post(context.request, "/auth/recovery/reset", {
      ...otp,
      password: INERT_PASSWORD,
      confirmPassword: INERT_PASSWORD,
    }),
    "expired",
    410,
  );
  expect(
    (await snapshot()).events.some((e) => e.operation.startsWith("PUT")),
  ).toBe(false);
});

test("existing and nonexistent recovery requests return the same conditional notice", async ({
  context,
}) => {
  await seed();
  const a = await post(context.request, "/auth/recovery/request", {
    email: EMAIL,
  });
  const b = await post(context.request, "/auth/recovery/request", {
    email: OTHER,
  });
  await outcome(a, "check_email");
  await outcome(b, "check_email");
  expect(await a.text()).toBe(await b.text());
  expect((await sessionCookies(context)).length).toBe(0);
});

test("uncertain confirmation consumes the simulated token but stages no browser session and never retries", async ({
  context,
}) => {
  await post(context.request, "/auth/signup", {
    email: EMAIL,
    password: INERT_PASSWORD,
    confirmPassword: INERT_PASSWORD,
  });
  const otp = await mail();
  await control("fault", {
    operation: "POST /auth/v1/verify",
    kind: "drop-after",
  });
  await outcome(
    await post(context.request, "/auth/confirm/verify", otp),
    "unavailable",
    503,
  );
  expect((await sessionCookies(context)).length).toBe(0);
  expect(
    (await snapshot()).events.filter((e) => e.operation.endsWith("/verify"))
      .length,
  ).toBe(1);
  expect((await snapshot()).users[0]?.confirmed).toBe(true);
});

test("uncertain profile write is not retried; an explicit new read resolves its state", async ({
  context,
}) => {
  await seed();
  await login(context);
  const old = await account(context);
  await control("fault", {
    operation: "PATCH /rest/v1/profiles",
    kind: "drop-after",
  });
  await outcome(
    await post(context.request, "/auth/account/profile", {
      displayName: "Accepted without acknowledgement",
      expectedUpdatedAt: old.updatedAt,
      revision: old.revision,
    }),
    "unavailable",
    503,
  );
  expect(
    (await snapshot()).events.filter((e) => e.operation.startsWith("PATCH"))
      .length,
  ).toBe(1);
  expect((await account(context)).displayName).toBe(
    "Accepted without acknowledgement",
  );
});

test("uncertain password update is not retried and installs no login session", async ({
  context,
}) => {
  await seed();
  await post(context.request, "/auth/recovery/request", { email: EMAIL });
  const otp = await mail(EMAIL, "recovery");
  await control("fault", {
    operation: "PUT /auth/v1/user",
    kind: "drop-after",
  });
  const password = "Inert-uncertain-password-987";
  await outcome(
    await post(context.request, "/auth/recovery/reset", {
      ...otp,
      password,
      confirmPassword: password,
    }),
    "unavailable",
    503,
  );
  expect(
    (await snapshot()).events.filter((e) => e.operation.startsWith("PUT"))
      .length,
  ).toBe(1);
  expect((await sessionCookies(context)).length).toBe(0);
  await login(context, EMAIL, password);
});

test("provider logout acknowledgement loss still clears local cookies and fences private access", async ({
  context,
}) => {
  await seed();
  await login(context);
  await control("fault", {
    operation: "POST /auth/v1/logout",
    kind: "drop-after",
  });
  await outcome(
    await post(context.request, "/auth/logout", {}),
    "local_signed_out",
  );
  expect((await sessionCookies(context)).length).toBe(0);
  await outcome(
    await context.request.get(ORIGIN + "/auth/account"),
    "anonymous",
    401,
  );
  expect(
    (await snapshot()).events.filter((e) => e.operation.endsWith("/logout"))
      .length,
  ).toBe(1);
});

test("a late refresh response cannot remove the logout fence or restore private access", async ({
  context,
}) => {
  await seed();
  await cookieFixture(context, EMAIL, true);
  await control("hold", { operation: "POST /auth/v1/token" });
  const pending = context.request.get(ORIGIN + "/auth/account");
  await waitBarrier();
  await outcome(
    await post(context.request, "/auth/logout", {}),
    "local_signed_out",
  );
  await control("release");
  const late = await pending;
  expect(late.status()).toBe(200);
  // SDK refresh may reinstall cookies. The independent HttpOnly fence must win.
  expect(
    (await context.cookies()).some((c) => c.name === FENCE && c.httpOnly),
  ).toBe(true);
  const count = (await snapshot()).events.length;
  await outcome(
    await context.request.get(ORIGIN + "/auth/account"),
    "anonymous",
    401,
  );
  expect((await snapshot()).events.length).toBe(count);
});

test("logout while a real profile read is in flight cannot reveal a stale response", async ({
  page,
  context,
}) => {
  await seed();
  await login(context);
  await control("hold", { operation: "GET /rest/v1/profiles" });
  await page.goto("/account");
  await waitBarrier();
  await page
    .getByRole("button", { name: "Sign out on this device", exact: true })
    .click();
  await expect(page).toHaveURL(ORIGIN + "/login");
  await control("release");
  await page.goto("/account");
  await expect(
    page.getByRole("heading", { name: "Account information is hidden" }),
  ).toBeVisible();
  expect((await page.content()).includes(EMAIL)).toBe(false);
});

test("two actual tabs coordinate logout and stale history/visibility cannot restore private data", async ({
  page,
  context,
}) => {
  await seed();
  await uiLogin(page);
  await page.goto("/account");
  await expect(page.getByText(EMAIL, { exact: true })).toBeVisible();
  const b = await context.newPage();
  await b.goto("/account");
  await expect(b.getByText(EMAIL, { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Sign out on this device", exact: true })
    .click();
  await expect(page).toHaveURL(ORIGIN + "/login");
  await expect(
    b.getByRole("heading", { name: "Account information is hidden" }),
  ).toBeVisible();
  await b.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
    window.dispatchEvent(
      new PageTransitionEvent("pageshow", { persisted: true }),
    );
    window.dispatchEvent(new Event("focus"));
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(
    b.getByRole("heading", { name: "Account information is hidden" }),
  ).toBeVisible();
  expect((await b.content()).includes(EMAIL)).toBe(false);
  await b.goto("/login");
  await b.goBack();
  await expect(
    b.getByRole("heading", { name: "Account information is hidden" }),
  ).toBeVisible();
  await b.close();
});

test("foreground revalidation replaces hidden private state with a fresh verified profile", async ({
  page,
  context,
}) => {
  await seed();
  await login(context);
  await page.goto("/account");
  await expect(page.getByText(EMAIL, { exact: true })).toBeVisible();
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "hidden",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.getByLabel("Display name")).toHaveCount(0);
  await control("configure", { email: EMAIL, change: "change-profile" });
  await page.evaluate(() => {
    Object.defineProperty(document, "visibilityState", {
      configurable: true,
      value: "visible",
    });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await expect(page.getByLabel("Display name")).toHaveValue(
    "Changed by another request",
  );
});

for (const width of [320, 375, 768, 1440])
  test(`connected identity stays accessible at ${width}px and enlarged text`, async ({
    page,
    context,
  }, info) => {
    await seed();
    await login(context);
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/account");
    await expect(page.getByLabel("Display name")).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
    await page.getByLabel("Display name").focus();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Save display name", exact: true }),
    ).toBeFocused();
    for (const scale of ["100%", "200%"]) {
      await page.evaluate((size) => {
        document.documentElement.style.fontSize = size;
      }, scale);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
      await expect(page.getByLabel("Display name")).toBeVisible();
    }
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "100%";
    });
    await page.screenshot({
      path: info.outputPath(`account-${width}.png`),
      fullPage: true,
    });
  });
