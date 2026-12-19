import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

// Inert synthetic values only. Valid UI responses are intercepted IN THE BROWSER.
// The production server never receives a valid verification token in this suite.
const TOKEN = "INERT_BROWSER_TOKEN_" + "a".repeat(48);
const link =
  "/auth/confirm#token_hash=" + TOKEN + "&type=email&next=%2Fpackages";

test("confirmation landing scrubs the fragment, never consumes on GET and stays accessible", async ({
  page,
}) => {
  const requested: string[] = [];
  page.on("request", (r) => requested.push(r.url()));
  const landing = await page.goto(link);
  expect(landing?.headers()["cache-control"]).toContain("no-store");
  expect(landing?.headers()["referrer-policy"]).toBe("no-referrer");
  await expect(
    page.getByRole("button", { name: "Confirm email", exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL("http://localhost:3126/auth/confirm");
  expect(
    requested.some(
      (u) => u.includes(TOKEN) || u.includes("/auth/confirm/verify"),
    ),
  ).toBe(false);
  expect(await page.content()).not.toContain(TOKEN);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("explicit confirmation sends one POST and renders success without secrets", async ({
  page,
}) => {
  const messages: string[] = [];
  page.on("console", (m) => messages.push(m.text()));
  let calls = 0;
  await page.route("**/auth/confirm/verify", async (route) => {
    calls++;
    expect(route.request().method()).toBe("POST");
    expect(route.request().postDataJSON()).toEqual({
      token_hash: TOKEN,
      type: "email",
      next: "/packages",
    });
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ state: "confirmed", next: "/packages" }),
    });
  });
  await page.goto(link);
  await page
    .getByRole("button", { name: "Confirm email", exact: true })
    .evaluate((button) => {
      if (button instanceof HTMLButtonElement) {
        button.click();
        button.click();
      }
    });
  await expect(
    page.getByRole("heading", { name: "Your email is confirmed" }),
  ).toBeVisible();
  expect(calls).toBe(1);
  await expect(
    page.getByText("Another sign-in is not needed here.", { exact: false }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Your account", exact: true }),
  ).toHaveAttribute("href", "/account");
  await expect(
    page.getByRole("link", { name: "Continue exploring", exact: true }),
  ).toHaveAttribute("href", "/packages");
  expect(messages.join("\n")).not.toContain(TOKEN);
  expect(await page.content()).not.toContain(TOKEN);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await mkdir("test-results/auth-browser/screenshots", { recursive: true });
  await page.screenshot({
    path: "test-results/auth-browser/screenshots/confirmation-desktop.png",
    fullPage: true,
  });
  await page.getByRole("link", { name: "Continue exploring" }).click();
  await expect(page).toHaveURL("http://localhost:3126/packages");
});

test("expired state is safe and fits mobile without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("**/auth/confirm/verify", (r) =>
    r.fulfill({
      status: 410,
      contentType: "application/json",
      body: '{"state":"expired"}',
    }),
  );
  await page.goto(link);
  await page
    .getByRole("button", { name: "Confirm email", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "This confirmation link has expired" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await mkdir("test-results/auth-browser/screenshots", { recursive: true });
  await page.screenshot({
    path: "test-results/auth-browser/screenshots/confirmation-mobile.png",
    fullPage: true,
  });
});

test("invalid fragment never submits or renders injected text", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/auth/confirm/verify", async (r) => {
    calls++;
    await r.abort();
  });
  await page.goto(
    "/auth/confirm#token_hash=%3Csvg%20onload%3Dalert(1)%3E&type=email",
  );
  await expect(
    page.getByRole("heading", { name: "This confirmation link is not valid" }),
  ).toBeVisible();
  expect(calls).toBe(0);
  expect(await page.content()).not.toContain("onload=alert");
});

test("an uncertain response cannot be retried and never reflects raw error text", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/auth/confirm/verify", (r) => {
    calls++;
    return r.fulfill({
      status: 503,
      contentType: "application/json",
      body: JSON.stringify({ state: "unavailable", message: TOKEN }),
    });
  });
  await page.goto(link);
  await page
    .getByRole("button", { name: "Confirm email", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "We could not complete confirmation" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Confirm email", exact: true }),
  ).toHaveCount(0);
  expect(calls).toBe(1);
  expect(await page.content()).not.toContain(TOKEN);
});

test("untrusted response destinations never navigate outside Ghumne", async ({
  page,
}) => {
  await page.route("**/auth/confirm/verify", (r) =>
    r.fulfill({
      status: 200,
      contentType: "application/json",
      body: '{"state":"confirmed","next":"https://evil.example"}',
    }),
  );
  await page.goto(link);
  await page
    .getByRole("button", { name: "Confirm email", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "We could not complete confirmation" }),
  ).toBeVisible();
  await expect(page).toHaveURL("http://localhost:3126/auth/confirm");
});

test("unsafe link redirects are refused before any POST", async ({ page }) => {
  let calls = 0;
  await page.route("**/auth/confirm/verify", async (r) => {
    calls++;
    await r.abort();
  });
  await page.goto(link + "%2F%2Fevil.example");
  await expect(
    page.getByRole("heading", { name: "This confirmation link is not valid" }),
  ).toBeVisible();
  expect(calls).toBe(0);
});

test("real local route rejects GET, cross-origin writes and legacy token queries without Auth", async ({
  request,
}) => {
  const get = await request.get("/auth/confirm/verify");
  expect(get.status()).toBe(405);
  expect(await get.json()).toEqual({ state: "invalid" });
  const head = await request.head("/auth/confirm/verify");
  expect(head.status()).toBe(405);
  const post = await request.post("/auth/confirm/verify", {
    headers: { origin: "https://evil.example" },
    data: { token_hash: TOKEN, type: "email" },
  });
  expect(post.status()).toBe(403);
  expect(await post.text()).not.toContain(TOKEN);
  const legacy = await request.get(
    "/auth/confirm?token_hash=" + TOKEN + "&next=https://evil.example",
    { maxRedirects: 0 },
  );
  expect(legacy.status()).toBe(303);
  expect(legacy.headers().location).toBe(
    "https://ghumnenp.vercel.app/auth/confirm",
  ); // Redirect is NOT followed by this offline test.
  expect(legacy.headers()["referrer-policy"]).toBe("no-referrer");
  expect(legacy.headers()["cache-control"]).toContain("no-store");
});
