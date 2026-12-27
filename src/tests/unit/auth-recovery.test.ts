import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  AUTH_HEADERS,
  GHUMNE_ORIGIN,
  GHUMNE_SUPABASE_ORIGIN,
} from "@/features/auth/confirmation-policy";
import {
  FORGOT_PATH,
  RESET_PATH,
  parseRecoveryEmail,
  parseRecoveryFragment,
  parseRecoveryToken,
  parseResetPayload,
  resetFieldErrors,
} from "@/features/auth/recovery-policy";
vi.mock("server-only", () => ({}));
import {
  POST as forgot,
  GET as forgotGet,
} from "@/app/auth/recovery/request/route";
import {
  POST as reset,
  GET as resetGet,
} from "@/app/auth/recovery/reset/route";
import { getRecoveryConfiguration } from "@/lib/supabase/recovery-configuration";
import { createAuthFetch } from "@/lib/supabase/auth-fetch";
import { createPasswordFetch } from "@/lib/supabase/password-fetch";
import { createSignupFetch } from "@/lib/supabase/signup-fetch";
import { proxy } from "@/proxy";
import ForgotPage from "@/app/(auth)/forgot-password/page";
import ResetPage from "@/app/(auth)/reset-password/page";

// Explicit MOCK policy and credentials. No actual hosted policy is established.
const policy = {
  minLength: 12,
  requiredCharacters: [{ label: "a digit", characters: "0123456789" }],
};
const config = {
  status: "reviewed",
  projectRef: "enyfguwoqhcprqeuhain",
  recoveryRedirect: GHUMNE_ORIGIN + "/reset-password",
  emailFlowReviewed: true,
  passwordPolicy: policy,
};
const EMAIL = "traveler@example.invalid",
  PASSWORD = "  INERT_recovery_123  ",
  TOKEN = "INERT_RECOVERY_" + "a".repeat(48),
  ID = "8c1f10df-ce8d-427a-a392-9cfcc0c230ef";
const payload = {
  token_hash: TOKEN,
  type: "recovery",
  password: PASSWORD,
  confirmPassword: PASSWORD,
};
const network = vi.fn<typeof fetch>();
const jwt = (claims: Record<string, unknown> = {}) =>
  [
    "eyJhbGciOiJIUzI1NiJ9",
    Buffer.from(
      JSON.stringify({
        sub: ID,
        iss: GHUMNE_SUPABASE_ORIGIN + "/auth/v1",
        aud: "authenticated",
        exp: Math.floor(Date.now() / 1000) + 3600,
        ...claims,
      }),
    ).toString("base64url"),
    "INERT_NOT_A_SIGNATURE",
  ].join(".");
const verified = () => ({
  user: { id: ID },
  access_token: jwt(),
  refresh_token: "INERT_RECOVERY_REFRESH",
  token_type: "bearer",
});
function request(
  path: string,
  body: unknown,
  headers: Record<string, string> = {},
  origin = GHUMNE_ORIGIN,
) {
  return new NextRequest(origin + path, {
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
  vi.stubEnv("GHUMNE_RECOVERY_CONFIGURATION", JSON.stringify(config));
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", GHUMNE_SUPABASE_ORIGIN);
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "sb_publishable_INERT_RECOVERY_ONLY",
  );
  vi.stubGlobal("fetch", network);
  network.mockResolvedValue(Response.json({}));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("strict recovery and mock password policy", () => {
  it("trims email only, preserves password bytes and validates mismatch with the existing rules", () => {
    expect(parseRecoveryEmail({ email: ` ${EMAIL} ` })).toEqual({
      email: EMAIL,
    });
    expect(parseResetPayload(payload, policy)).toEqual({
      token_hash: TOKEN,
      type: "recovery",
      password: PASSWORD,
    });
    expect(resetFieldErrors("short", "different", policy)).toHaveProperty(
      "password",
    );
    expect(resetFieldErrors(PASSWORD, "different", policy)).toEqual({
      confirmPassword: "Enter the same password in both fields.",
    });
  });
  it.each([
    null,
    [],
    {},
    { email: "invalid" },
    { email: "a".repeat(255) },
    { email: EMAIL, next: "/" },
    { email: EMAIL, userId: ID },
  ])("rejects malformed account selectors", (body) =>
    expect(parseRecoveryEmail(body)).toBeNull(),
  );
  it.each([
    null,
    {},
    { token_hash: TOKEN, type: "email" },
    { token_hash: "small", type: "recovery" },
    { token_hash: "x".repeat(257), type: "recovery" },
    { token_hash: jwt(), type: "recovery" },
    { token_hash: TOKEN, type: "recovery", next: "//evil.example" },
    { token_hash: TOKEN, type: "recovery", userId: ID },
  ])("accepts recovery hash only", (body) =>
    expect(parseRecoveryToken(body)).toBeNull(),
  );
  it.each([
    "",
    "#type=recovery",
    "#access_token=INERT_NORMAL&refresh_token=INERT_REFRESH&type=recovery",
    `#token_hash=${TOKEN}&type=email`,
    `#token_hash=${TOKEN}&type=recovery&type=recovery`,
    `#token_hash=${TOKEN}&type=recovery&next=/packages`,
    "#" + "a".repeat(1024),
  ])("rejects unsafe/ambiguous link fields", (fragment) =>
    expect(parseRecoveryFragment(fragment)).toBeNull(),
  );
  it("accepts the exact recovery fragment without converting it to a redirect", () =>
    expect(parseRecoveryFragment(`#token_hash=${TOKEN}&type=recovery`)).toEqual(
      { token_hash: TOKEN, type: "recovery" },
    ));
  it.each([
    { ...payload, password: "short" },
    { ...payload, confirmPassword: "different" },
    { ...payload, password: "x".repeat(1025) },
    { ...payload, role: "admin" },
    { ...payload, userId: ID },
    { ...payload, access_token: jwt() },
    { ...payload, next: "/" },
  ])("rejects password/account/role/session injection", (body) =>
    expect(parseResetPayload(body, policy)).toBeNull(),
  );
  it.each([
    undefined,
    "Unknown",
    "{}",
    "x".repeat(8193),
    JSON.stringify({ ...config, projectRef: "wrong" }),
    JSON.stringify({ ...config, recoveryRedirect: "//evil.example" }),
    JSON.stringify({ ...config, emailFlowReviewed: false }),
    JSON.stringify({
      ...config,
      passwordPolicy: { minLength: 0, requiredCharacters: [] },
    }),
  ])("holds invalid/unreviewed configuration", (value) => {
    vi.stubEnv("GHUMNE_RECOVERY_CONFIGURATION", value);
    expect(getRecoveryConfiguration()).toBeNull();
  });
  it("SSR holds recovery by default, renders no reset fields/token and makes no Auth call", () => {
    vi.stubEnv("GHUMNE_RECOVERY_CONFIGURATION", undefined);
    expect(renderToStaticMarkup(createElement(ForgotPage))).toContain(
      "Password recovery is not open yet",
    );
    const html = renderToStaticMarkup(createElement(ResetPage));
    expect(html).toContain("Enable JavaScript");
    expect(html).not.toContain('name="password"');
    expect(html).not.toContain(TOKEN);
    expect(network).not.toHaveBeenCalled();
  });
});

describe("recovery request handler", () => {
  it("sends only email to the pinned fixed-redirect recover endpoint without cookies or metadata", async () => {
    const response = await forgot(
      request(
        FORGOT_PATH,
        { email: ` ${EMAIL} ` },
        {
          cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT_OLD",
          authorization: "Bearer INERT_NORMAL",
        },
      ),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ state: "check_email" });
    expect(network).toHaveBeenCalledOnce();
    const [url, init] = network.mock.calls[0]!;
    expect(url).toBe(
      GHUMNE_SUPABASE_ORIGIN +
        "/auth/v1/recover?redirect_to=" +
        encodeURIComponent(GHUMNE_ORIGIN + "/reset-password"),
    );
    expect(init).toMatchObject({
      method: "POST",
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
    });
    expect(JSON.parse(String(init?.body))).toEqual({ email: EMAIL });
    expect(new Headers(init?.headers).get("authorization")).toBe(
      "Bearer sb_publishable_INERT_RECOVERY_ONLY",
    );
    expect(new Headers(init?.headers).has("cookie")).toBe(false);
    expect(response.cookies.getAll()).toEqual([]);
  });
  it.each([
    [200, {}],
    [200, { id: ID }],
    [400, { code: "user_not_found", msg: EMAIL }],
    [404, { code: "email_not_found" }],
    [422, { code: "validation_failed" }],
  ])("does not distinguish account existence", async (status, body) => {
    network.mockResolvedValue(
      Response.json(body, { status: status as number }),
    );
    const response = await forgot(request(FORGOT_PATH, { email: EMAIL }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ state: "check_email" });
  });
  it.each([401, 403, 429, 500])(
    "stops on service failure %s",
    async (status) => {
      network.mockResolvedValue(Response.json({ message: EMAIL }, { status }));
      const response = await forgot(request(FORGOT_PATH, { email: EMAIL }));
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ state: "unavailable" });
      expect(network).toHaveBeenCalledOnce();
    },
  );
});

describe("recovery-only password update", () => {
  it("verifies recovery before PUT using only the returned recovery bearer; exposes no session or cookies", async () => {
    network
      .mockResolvedValueOnce(Response.json(verified()))
      .mockResolvedValueOnce(Response.json({ id: ID, email: EMAIL }));
    const response = await reset(
      request(RESET_PATH, payload, {
        cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT_OLD",
        authorization: "Bearer INERT_NORMAL",
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ state: "updated" });
    expect(network).toHaveBeenCalledTimes(2);
    const [verifyUrl, verifyInit] = network.mock.calls[0]!,
      [updateUrl, updateInit] = network.mock.calls[1]!;
    expect(verifyUrl).toBe(GHUMNE_SUPABASE_ORIGIN + "/auth/v1/verify");
    expect(verifyInit?.method).toBe("POST");
    expect(JSON.parse(String(verifyInit?.body))).toEqual({
      token_hash: TOKEN,
      type: "recovery",
    });
    expect(updateUrl).toBe(GHUMNE_SUPABASE_ORIGIN + "/auth/v1/user");
    expect(updateInit?.method).toBe("PUT");
    expect(JSON.parse(String(updateInit?.body))).toEqual({
      password: PASSWORD,
    });
    expect(new Headers(updateInit?.headers).get("authorization")).toBe(
      "Bearer " + jwt(),
    );
    expect(new Headers(updateInit?.headers).has("cookie")).toBe(false);
    expect(response.cookies.getAll()).toEqual([]);
    for (const [name, value] of Object.entries(AUTH_HEADERS))
      expect(response.headers.get(name)).toBe(value);
  });
  it("a normal login cookie/JWT without a recovery token cannot authorize a password update", async () => {
    const response = await reset(
      request(
        RESET_PATH,
        { password: PASSWORD, confirmPassword: PASSWORD },
        {
          cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT_NORMAL",
          authorization: "Bearer " + jwt(),
        },
      ),
    );
    expect(response.status).toBe(400);
    expect(network).not.toHaveBeenCalled();
  });
  it.each(["unknown", "mock", "policy-unknown"])(
    "does not consume any OTP when %s",
    async (mode) => {
      vi.stubEnv(
        "GHUMNE_RECOVERY_CONFIGURATION",
        mode === "unknown"
          ? undefined
          : JSON.stringify({
              ...config,
              status: mode === "mock" ? "mock" : "reviewed",
              passwordPolicy: mode === "policy-unknown" ? null : policy,
            }),
      );
      expect((await reset(request(RESET_PATH, payload))).status).toBe(503);
      expect(network).not.toHaveBeenCalled();
    },
  );
  it.each([
    [403, "otp_expired", "expired", 410],
    [400, "otp_expired", "expired", 410],
    [400, "validation_failed", "invalid", 400],
    [403, "access_denied", "invalid", 400],
    [429, "over_request_rate_limit", "unavailable", 503],
    [500, "unexpected_failure", "unavailable", 503],
  ])(
    "expired/used/invalid links never reach update",
    async (status, code, state, expectedStatus) => {
      network.mockResolvedValue(
        Response.json({ code, msg: TOKEN }, { status: status as number }),
      );
      const response = await reset(request(RESET_PATH, payload));
      expect(response.status).toBe(expectedStatus);
      expect(await response.json()).toEqual({ state });
      expect(network).toHaveBeenCalledOnce();
    },
  );
  it.each([
    {},
    { user: { id: ID }, access_token: "INERT_NORMAL", token_type: "bearer" },
    { user: { id: "wrong" }, access_token: jwt(), token_type: "bearer" },
    {
      user: { id: ID },
      access_token: jwt({ sub: "wrong" }),
      token_type: "bearer",
    },
    {
      user: { id: ID },
      access_token: jwt({ iss: "https://other.supabase.co/auth/v1" }),
      token_type: "bearer",
    },
    {
      user: { id: ID },
      access_token: jwt({ aud: "anon" }),
      token_type: "bearer",
    },
    { user: { id: ID }, access_token: jwt({ exp: 1 }), token_type: "bearer" },
    {
      user: { id: ID },
      access_token: jwt({ nbf: 9999999999 }),
      token_type: "bearer",
    },
  ])(
    "requires a consistent current session from verify(recovery)",
    async (body) => {
      network.mockResolvedValue(Response.json(body));
      const response = await reset(request(RESET_PATH, payload));
      expect(response.status).toBe(503);
      expect(network).toHaveBeenCalledOnce();
    },
  );
  it.each(["network", "mismatch", "rejection", "malformed"])(
    "never retries an uncertain update: %s",
    async (kind) => {
      network.mockResolvedValueOnce(Response.json(verified()));
      if (kind === "network")
        network.mockRejectedValueOnce(new Error(PASSWORD));
      else
        network.mockResolvedValueOnce(
          kind === "malformed"
            ? new Response("not-json")
            : Response.json(
                { id: "wrong", message: PASSWORD },
                { status: kind === "rejection" ? 422 : 200 },
              ),
        );
      const response = await reset(request(RESET_PATH, payload));
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ state: "unavailable" });
      expect(network).toHaveBeenCalledTimes(2);
      expect(response.cookies.getAll()).toEqual([]);
    },
  );
});

describe("recovery route security, failures and old capability boundaries", () => {
  it.each([FORGOT_PATH, RESET_PATH])(
    "mock/unknown mode blocks %s",
    async (path) => {
      for (const value of [
        undefined,
        JSON.stringify({ ...config, status: "mock" }),
      ]) {
        vi.stubEnv("GHUMNE_RECOVERY_CONFIGURATION", value);
        expect(
          (
            await (path === FORGOT_PATH ? forgot : reset)(
              request(path, path === FORGOT_PATH ? { email: EMAIL } : payload),
            )
          ).status,
        ).toBe(503);
      }
      expect(network).not.toHaveBeenCalled();
    },
  );
  it.each([
    { origin: "https://evil.example" },
    { origin: "null" },
    { origin: "" },
    { origin: "http://localhost:3000" },
    { origin: GHUMNE_ORIGIN, "sec-fetch-site": "cross-site" },
  ])("rejects CSRF before any Auth call", async (headers) => {
    for (const [path, handler] of [
      [FORGOT_PATH, forgot],
      [RESET_PATH, reset],
    ] as const)
      expect(
        (
          await handler(
            request(path, payload, headers as Record<string, string>),
          )
        ).status,
      ).toBe(403);
    expect(network).not.toHaveBeenCalled();
  });
  it.each([
    ["{", {}],
    ["x".repeat(16385), {}],
    [payload, { "content-length": "16385" }],
    [payload, { "content-length": "invalid" }],
    [payload, { "content-type": "text/plain" }],
    [{ ...payload, next: "//evil.example" }, {}],
  ])("rejects body/content/extra fields", async (body, headers) => {
    expect(
      (
        await reset(
          request(RESET_PATH, body, headers as Record<string, string>),
        )
      ).status,
    ).toBe(400);
    expect(network).not.toHaveBeenCalled();
  });
  it.each(["?next=//evil.example", "?redirect_to=/login"])(
    "rejects server endpoint query destinations",
    async (query) => {
      expect(
        (await forgot(request(FORGOT_PATH + query, { email: EMAIL }))).status,
      ).toBe(400);
      expect((await reset(request(RESET_PATH + query, payload))).status).toBe(
        400,
      );
      expect(network).not.toHaveBeenCalled();
    },
  );
  it("refuses request Origin/URL disagreement and a wrong configured database target", async () => {
    expect(
      (
        await forgot(
          request(FORGOT_PATH, { email: EMAIL }, {}, "https://other.example"),
        )
      ).status,
    ).toBe(403);
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://other.supabase.co");
    expect((await reset(request(RESET_PATH, payload))).status).toBe(503);
    expect(network).not.toHaveBeenCalled();
  });
  it.each(["network", "malformed", "oversized"])(
    "bounds/redacts %s failures without logging or retry",
    async (kind) => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      if (kind === "network") network.mockRejectedValue(new Error(TOKEN));
      else
        network.mockResolvedValue(
          new Response(kind === "malformed" ? "broken" : "x".repeat(262145)),
        );
      expect(await (await reset(request(RESET_PATH, payload))).text()).toBe(
        '{"state":"unavailable"}',
      );
      expect(network).toHaveBeenCalledOnce();
      expect(log).not.toHaveBeenCalled();
      log.mockRestore();
    },
  );
  it("GET cannot request email, consume tokens or change passwords", async () => {
    for (const handler of [forgotGet, resetGet]) {
      const response = await handler();
      expect(response.status).toBe(405);
      expect(response.headers.get("allow")).toBe("POST");
    }
    expect(network).not.toHaveBeenCalled();
  });
  it.each(["/forgot-password", "/reset-password"])(
    "page privacy and query sanitation skip normal-session refresh",
    async (page) => {
      const response = await proxy(
        new NextRequest(GHUMNE_ORIGIN + page, {
          headers: {
            cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT_NORMAL",
          },
        }),
      );
      for (const [name, value] of Object.entries(AUTH_HEADERS))
        expect(response.headers.get(name)).toBe(value);
      for (const query of [
        "?token_hash=PRIVATE",
        "?access_token=PRIVATE",
        "?next=//evil.example",
      ]) {
        const clean = await proxy(
          new NextRequest(GHUMNE_ORIGIN + page + query),
        );
        expect(clean.status).toBe(303);
        expect(clean.headers.get("location")).toBe(GHUMNE_ORIGIN + page);
      }
      expect(network).not.toHaveBeenCalled();
    },
  );
  it("does not broaden password, signup or confirmation transports for recovery request/update", async () => {
    for (const path of ["/recover", "/user"])
      for (const transport of [
        createAuthFetch(GHUMNE_SUPABASE_ORIGIN),
        createPasswordFetch(),
        createSignupFetch(),
      ])
        await expect(
          transport(GHUMNE_SUPABASE_ORIGIN + "/auth/v1" + path, {
            method: path === "/user" ? "PUT" : "POST",
          }),
        ).rejects.toThrow();
    expect(network).not.toHaveBeenCalled();
  });
});
