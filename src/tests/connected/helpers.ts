import {
  expect,
  type APIRequestContext,
  type APIResponse,
  type BrowserContext,
  type Page,
} from "@playwright/test";
import { INERT_PASSWORD } from "../../../scripts/lib/stateful-auth-provider.ts";
export const ORIGIN = "https://ghumnenp.vercel.app";
export const COOKIE = "sb-enyfguwoqhcprqeuhain-auth-token";
export const FENCE = "ghumne-account-signed-out";
export const EMAIL = "connected-a@example.invalid";
export const OTHER = "connected-b@example.invalid";
export { INERT_PASSWORD };
export type Account = {
  email: string;
  displayName: string;
  updatedAt: string;
  revision: string;
};
export type Outcome = { state: string; next?: string; account?: Account };
export type Snapshot = {
  users: {
    id: string;
    email: string;
    confirmed: boolean;
    profile: { id: string; display_name: string; updated_at: string } | null;
  }[];
  sessions: { userId: string; revoked: boolean; recovery: boolean }[];
  events: { operation: string; userId: string | null }[];
  barrierEntered: boolean;
};
export async function control<T = Record<string, unknown>>(
  action: string,
  data = {},
) {
  // Node fetch to a numeric loopback address, independent of Playwright defaults.
  const response = await fetch("http://127.0.0.1:3133/control", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, ...data }),
  });
  expect(response.ok, "Isolated control succeeded").toBe(true);
  return (await response.json()) as T;
}
export const snapshot = () => control<Snapshot>("snapshot");
export const seed = (email = EMAIL, confirmed = true, padding = 0) =>
  control<{ id: string; email: string }>("seed", { email, confirmed, padding });
export const mail = (email = EMAIL, type: "email" | "recovery" = "email") =>
  control<{ token_hash: string; type: "email" | "recovery" }>("mail", {
    email,
    type,
  });
export async function post(
  client: APIRequestContext,
  path: string,
  data: unknown,
  headers = {},
) {
  return client.post(ORIGIN + path, {
    data,
    headers: { Origin: ORIGIN, "sec-fetch-site": "same-origin", ...headers },
  });
}
export async function outcome(
  response: APIResponse,
  state: string,
  status = 200,
) {
  expect(response.status()).toBe(status);
  expect(response.headers()["x-ghumne-test-loopback"]).toBe("1");
  expect(response.headers()["cache-control"]).toContain("no-store");
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
  const body = (await response.json()) as Outcome;
  expect(body.state).toBe(state);
  return body;
}
export async function login(
  context: BrowserContext,
  email = EMAIL,
  password = INERT_PASSWORD,
) {
  const response = await post(context.request, "/auth/login", {
    email,
    password,
    next: "/packages",
  });
  await outcome(response, "signed_in");
  return response;
}
export async function account(context: BrowserContext) {
  const body = await outcome(
    await context.request.get(ORIGIN + "/auth/account"),
    "ready",
  );
  expect(Boolean(body.account)).toBe(true);
  return body.account!;
}
export async function cookieFixture(
  context: BrowserContext,
  email = EMAIL,
  expired = false,
  deadRefresh = false,
) {
  const session = await control("session", { email, expired, deadRefresh });
  const encoded =
    "base64-" + Buffer.from(JSON.stringify(session)).toString("base64url");
  await context.addCookies([
    {
      name: COOKIE,
      value: encoded,
      domain: "ghumnenp.vercel.app",
      path: "/",
      secure: true,
      sameSite: "Lax",
    },
  ]);
}
export async function uiLogin(
  page: Page,
  email = EMAIL,
  password = INERT_PASSWORD,
) {
  await page.goto("/login?next=/packages");
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[name="password"]').fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(ORIGIN + "/packages");
}
export async function waitBarrier() {
  await expect.poll(async () => (await snapshot()).barrierEntered).toBe(true);
}
export async function sessionCookies(context: BrowserContext) {
  return (await context.cookies()).filter((c) => c.name.startsWith(COOKIE));
}
