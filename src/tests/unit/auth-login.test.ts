import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  AUTH_HEADERS,
  GHUMNE_ORIGIN,
  GHUMNE_SUPABASE_ORIGIN,
} from "@/features/auth/confirmation-policy";
import {
  LOGIN_PATH,
  loginFieldErrors,
  parseLoginPayload,
  safeLoginNext,
} from "@/features/auth/login-policy";
vi.mock("server-only", () => ({}));
import { POST, GET } from "@/app/auth/login/route";
import { createPasswordFetch } from "@/lib/supabase/password-fetch";
import { isCurrentPasswordSession } from "@/lib/supabase/password";
import { createAuthFetch } from "@/lib/supabase/auth-fetch";
import { proxy } from "@/proxy";

const EMAIL = "traveler@example.invalid",
  PASSWORD = "  INERT_login_password  ";
const USER = {
  id: "daed68e9-9c55-4dfc-bba5-7a4d760db635",
  aud: "authenticated",
  role: "authenticated",
  email: EMAIL,
  email_confirmed_at: "2026-10-22T00:00:00Z",
  created_at: "2026-10-22T00:00:00Z",
  app_metadata: { provider: "email" },
  user_metadata: { role: "admin" },
  identities: [],
};
const jwt = (patch: Record<string, unknown> = {}) =>
  [
    Buffer.from('{"alg":"HS256","typ":"JWT"}').toString("base64url"),
    Buffer.from(
      JSON.stringify({
        iss: GHUMNE_SUPABASE_ORIGIN + "/auth/v1",
        sub: USER.id,
        aud: "authenticated",
        exp: Math.floor(Date.now() / 1000) + 3600,
        ...patch,
      }),
    ).toString("base64url"),
    "INERT_NOT_A_SIGNATURE",
  ].join(".");
const session = () => ({
  access_token: jwt(),
  refresh_token: "INERT_LOGIN_REFRESH",
  expires_in: 3600,
  token_type: "bearer" as const,
  user: USER,
});
const network = vi.fn<typeof fetch>();
function request(
  body: unknown = { email: EMAIL, password: PASSWORD, next: "/" },
  headers: Record<string, string> = {},
  url = GHUMNE_ORIGIN + LOGIN_PATH,
) {
  return new NextRequest(url, {
    method: "POST",
    headers: {
      origin: GHUMNE_ORIGIN,
      "content-type": "application/json",
      ...headers,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}
beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", GHUMNE_SUPABASE_ORIGIN);
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "sb_publishable_INERT_LOGIN_ONLY",
  );
  vi.stubGlobal("fetch", network);
  network.mockResolvedValue(Response.json(session()));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("password request and destination policy", () => {
  it("trims email only, preserves password bytes and does not accept role fields", () => {
    expect(
      parseLoginPayload({ email: ` ${EMAIL} `, password: PASSWORD }),
    ).toEqual({ email: EMAIL, password: PASSWORD, next: "/" });
    expect(
      parseLoginPayload({ email: EMAIL, password: PASSWORD, role: "admin" }),
    ).toBeNull();
    expect(loginFieldErrors("bad", "")).toEqual({
      email: "Enter a valid email address.",
      password: "Enter your password (up to 1,024 characters).",
    });
  });
  it.each(["/", "/packages"])("permits existing destination %s", (next) =>
    expect(safeLoginNext(next)).toBe(next),
  );
  it.each([
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/%2f%2fevil.example",
    "javascript:alert(1)",
    "/dashboard",
    "/packages?next=/admin",
    "/packages#private",
    " /",
    "/%0d%0aLocation:evil",
    ["/"],
    {},
    "",
  ])("rejects unsafe/unsupported destination %j", (next) => {
    expect(safeLoginNext(next)).toBeNull();
    expect(
      parseLoginPayload({ email: EMAIL, password: PASSWORD, next }),
    ).toBeNull();
  });
  it.each([
    null,
    [],
    { email: EMAIL, password: "" },
    { email: "bad", password: PASSWORD },
    { email: EMAIL, password: "x".repeat(1025) },
  ])("rejects malformed credentials without returning them", (value) =>
    expect(parseLoginPayload(value)).toBeNull(),
  );
});

describe("password SSR handler with intercepted SDK HTTP", () => {
  it("signs in once, stages host-only session cookies and returns no user/role/token data", async () => {
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ state: "signed_in", next: "/" });
    expect(network).toHaveBeenCalledOnce();
    const [url, init] = network.mock.calls[0]!;
    expect(String(url)).toBe(
      GHUMNE_SUPABASE_ORIGIN + "/auth/v1/token?grant_type=password",
    );
    expect(init).toMatchObject({
      method: "POST",
      redirect: "error",
      cache: "no-store",
    });
    expect(JSON.parse(String(init?.body))).toMatchObject({
      email: EMAIL,
      password: PASSWORD,
    });
    expect(response.cookies.getAll().some((c) => c.value)).toBe(true);
    for (const cookie of response.cookies.getAll())
      expect(cookie).toMatchObject({
        secure: true,
        sameSite: "lax",
        path: "/",
      });
    expect(response.headers.get("set-cookie")).not.toContain("Domain=");
    for (const [name, value] of Object.entries(AUTH_HEADERS))
      expect(response.headers.get(name)).toBe(value);
  });
  it("ignores prior session values, clears old chunks only after success and preserves preferences", async () => {
    const response = await POST(
      request(undefined, {
        cookie:
          "sb-enyfguwoqhcprqeuhain-auth-token.0=INERT_OLD; sb-enyfguwoqhcprqeuhain-auth-token.1=INERT_OLD; preference=keep",
      }),
    );
    expect(response.status).toBe(200);
    expect(network).toHaveBeenCalledOnce();
    expect(
      response.cookies.get("sb-enyfguwoqhcprqeuhain-auth-token.0")?.maxAge,
    ).toBe(0);
    expect(
      response.cookies.get("sb-enyfguwoqhcprqeuhain-auth-token.1")?.maxAge,
    ).toBe(0);
    expect(response.cookies.get("preference")).toBeUndefined();
  });
  it.each([
    "invalid_credentials",
    "email_not_confirmed",
    "user_not_found",
    "user_banned",
  ])(
    "gives the same credential response for %s without session changes/logs",
    async (code) => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {}),
        warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      network.mockResolvedValue(
        Response.json({ code, msg: PASSWORD }, { status: 400 }),
      );
      const response = await POST(request());
      expect(response.status).toBe(401);
      expect(await response.text()).toBe('{"state":"credentials"}');
      expect(response.cookies.getAll()).toEqual([]);
      expect(network).toHaveBeenCalledOnce();
      expect(log).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
    },
  );
  it.each([429, 500, 503])(
    "handles service failure %i without provider details or retries",
    async (status) => {
      network.mockResolvedValue(Response.json({ msg: PASSWORD }, { status }));
      const response = await POST(request());
      expect(response.status).toBe(503);
      expect(await response.text()).toBe('{"state":"unavailable"}');
      expect(response.cookies.getAll()).toEqual([]);
      expect(network).toHaveBeenCalledOnce();
    },
  );
  it("stops on uncertain network failure and leaves old browser cookies untouched", async () => {
    network.mockRejectedValue(Error(PASSWORD));
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain(PASSWORD);
    expect(response.cookies.getAll()).toEqual([]);
    expect(network).toHaveBeenCalledOnce();
  });
  it.each([
    "expired",
    "malformed",
    "wrong-user",
    "wrong-origin",
    "unconfirmed",
    "no-refresh",
    "future-not-before",
  ])("does not release cookies for %s sessions", async (mode) => {
    const patch =
      mode === "expired"
        ? { exp: 1 }
        : mode === "wrong-user"
          ? { sub: "other" }
          : mode === "wrong-origin"
            ? { iss: "https://evil.example/auth/v1" }
            : mode === "future-not-before"
              ? { nbf: Math.floor(Date.now() / 1000) + 3600 }
              : {};
    network.mockResolvedValue(
      Response.json({
        ...session(),
        access_token: mode === "malformed" ? "broken" : jwt(patch),
        ...(mode === "unconfirmed"
          ? { user: { ...USER, email_confirmed_at: null } }
          : {}),
        ...(mode === "no-refresh" ? { refresh_token: "" } : {}),
      }),
    );
    const response = await POST(request());
    expect(response.status).toBe(503);
    expect(response.cookies.getAll()).toEqual([]);
  });
  it("also checks the SDK session expiry, independent of the JWT", () => {
    const current = { ...session(), expires_at: 1 };
    expect(isCurrentPasswordSession(USER, current)).toBe(false);
  });
  it("keeps staged cookies isolated across simultaneous successful and rejected requests", async () => {
    network.mockImplementation(async (_input, init) =>
      JSON.parse(String(init?.body)).email === EMAIL
        ? Response.json(session())
        : Response.json({ code: "invalid_credentials" }, { status: 400 }),
    );
    const [success, rejected] = await Promise.all([
      POST(request()),
      POST(request({ email: "other@example.invalid", password: PASSWORD })),
    ]);
    expect(success.status).toBe(200);
    expect(success.cookies.getAll().some((cookie) => cookie.value)).toBe(true);
    expect(rejected.status).toBe(401);
    expect(rejected.cookies.getAll()).toEqual([]);
    expect(network).toHaveBeenCalledTimes(2);
  });
  it.each(["https://evil.example", "http://localhost:3000", "null"])(
    "rejects foreign Origin %s before Auth",
    async (origin) => {
      expect((await POST(request(undefined, { origin }))).status).toBe(403);
      expect(network).not.toHaveBeenCalled();
    },
  );
  it("rejects missing/cross-site/mismatched Origin before Auth", async () => {
    const req = request();
    req.headers.delete("origin");
    expect((await POST(req)).status).toBe(403);
    expect(
      (await POST(request(undefined, { "sec-fetch-site": "cross-site" })))
        .status,
    ).toBe(403);
    expect(
      (await POST(request(undefined, {}, "https://evil.example" + LOGIN_PATH)))
        .status,
    ).toBe(403);
    expect(network).not.toHaveBeenCalled();
  });
  it.each([
    "bad-json",
    "oversized",
    "extra-role",
    "wrong-type",
    "query",
    "bad-length",
    "unsafe-next",
  ])("rejects %s before Auth", async (mode) => {
    const body =
      mode === "bad-json"
        ? "{"
        : mode === "oversized"
          ? "x".repeat(8193)
          : {
              email: EMAIL,
              password: PASSWORD,
              ...(mode === "extra-role" ? { role: "admin" } : {}),
              ...(mode === "unsafe-next" ? { next: "//evil.example" } : {}),
            };
    const response = await POST(
      request(
        body,
        mode === "wrong-type"
          ? { "content-type": "application/x-www-form-urlencoded" }
          : mode === "bad-length"
            ? { "content-length": "invalid" }
            : {},
        GHUMNE_ORIGIN +
          LOGIN_PATH +
          (mode === "query" ? "?password=INERT" : ""),
      ),
    );
    expect(response.status).toBe(400);
    expect(network).not.toHaveBeenCalled();
  });
  it("never uses a different project or privileged public key", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://wrong.supabase.co");
    expect((await POST(request())).status).toBe(503);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", GHUMNE_SUPABASE_ORIGIN);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_secret_INERT");
    expect((await POST(request())).status).toBe(503);
    expect(network).not.toHaveBeenCalled();
  });
  it("permits only exact development localhost and retains its existing non-Secure cookie behavior", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const response = await POST(
      request(
        undefined,
        { origin: "http://localhost:3000" },
        "http://localhost:3000" + LOGIN_PATH,
      ),
    );
    expect(response.status).toBe(200);
    expect(
      response.cookies.getAll().every((c) => !c.secure && !c.httpOnly),
    ).toBe(true);
  });
  it("GET never attempts login", async () => {
    expect((await GET()).status).toBe(405);
    expect(network).not.toHaveBeenCalled();
  });
});

describe("operation separation and safe login landing", () => {
  it("does not broaden the existing confirmation transport", async () => {
    await expect(
      createAuthFetch(GHUMNE_SUPABASE_ORIGIN)(
        GHUMNE_SUPABASE_ORIGIN + "/auth/v1/token?grant_type=password",
        { method: "POST" },
      ),
    ).rejects.toThrow();
    expect(network).not.toHaveBeenCalled();
  });
  it.each([
    "/auth/v1/verify",
    "/auth/v1/signup",
    "/auth/v1/logout",
    "/auth/v1/token?grant_type=refresh_token",
    "/auth/v1/user",
  ])("password transport cannot call %s", async (path) => {
    await expect(
      createPasswordFetch()(GHUMNE_SUPABASE_ORIGIN + path, { method: "POST" }),
    ).rejects.toThrow("Sign-in transport unavailable");
    expect(network).not.toHaveBeenCalled();
  });
  it("blocks foreign hosts and a second attempt, including after failure", async () => {
    await expect(
      createPasswordFetch()(
        "https://evil.example/auth/v1/token?grant_type=password",
        { method: "POST" },
      ),
    ).rejects.toThrow();
    const transport = createPasswordFetch();
    network.mockRejectedValue(Error("INERT"));
    for (let i = 0; i < 2; i++)
      await expect(
        transport(
          GHUMNE_SUPABASE_ORIGIN + "/auth/v1/token?grant_type=password",
          { method: "POST" },
        ),
      ).rejects.toThrow("Sign-in transport unavailable");
    expect(network).toHaveBeenCalledOnce();
  });
  it("keeps login GET private and never refreshes an existing session", async () => {
    const response = await proxy(
      new NextRequest(GHUMNE_ORIGIN + "/login", {
        headers: { cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT_OLD" },
      }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(network).not.toHaveBeenCalled();
  });
  it.each([
    "next=//evil.example",
    "next=/&next=/packages",
    "email=INERT_PRIVATE",
    "next=/dashboard",
  ])("scrubs unsafe query %s before rendering", async (query) => {
    const response = await proxy(
      new NextRequest(GHUMNE_ORIGIN + "/login?" + query),
    );
    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toBe(GHUMNE_ORIGIN + "/login");
    expect(network).not.toHaveBeenCalled();
  });
  it("the isolated Next preload blocks fetch and HTTP before any connection", () => {
    const helper = pathToFileURL(
      resolve("scripts/lib/block-auth-test-network.mjs"),
    ).href;
    const result = spawnSync(
      process.execPath,
      [
        "--import",
        helper,
        "--input-type=module",
        "-e",
        'import http from "node:http"; import https from "node:https"; let count=0; for (const attempt of [()=>fetch("https://enyfguwoqhcprqeuhain.supabase.co"),()=>http.get("http://example.invalid"),()=>https.request("https://example.invalid")]) {try {await attempt();process.exit(1);} catch(e) {if(e.message!=="Offline Auth test blocked outbound HTTP") process.exit(2);count++;}} if(count!==3) process.exit(3);',
      ],
      {
        encoding: "utf8",
        env: { ...process.env, GHUMNE_OFFLINE_AUTH_TEST: "1" },
      },
    );
    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toBe("");
  });
});
