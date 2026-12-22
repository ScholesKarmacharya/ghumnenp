import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { readFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  AUTH_HEADERS,
  GHUMNE_ORIGIN,
  GHUMNE_SUPABASE_ORIGIN,
} from "@/features/auth/confirmation-policy";
import {
  SIGNUP_PATH,
  parseSignupPayload,
  passwordGuidance,
  signupFieldErrors,
} from "@/features/auth/signup-policy";
vi.mock("server-only", () => ({}));
import { POST, GET } from "@/app/auth/signup/route";
import { getSignupConfiguration } from "@/lib/supabase/signup-configuration";
import { createSignupFetch } from "@/lib/supabase/signup-fetch";
import { createAuthFetch } from "@/lib/supabase/auth-fetch";
import { createPasswordFetch } from "@/lib/supabase/password-fetch";
import { proxy } from "@/proxy";
import SignupPage from "@/app/(auth)/signup/page";

// EXPLICIT MOCK POLICY. No minimum/character rule for hosted Ghumne is known.
const policy = {
  minLength: 12,
  requiredCharacters: [{ label: "a digit", characters: "0123456789" }],
};
const configuration = {
  status: "reviewed",
  projectRef: "enyfguwoqhcprqeuhain",
  confirmationRequired: true,
  confirmationRedirect: GHUMNE_ORIGIN + "/auth/confirm",
  emailFlowReviewed: true,
  passwordPolicy: policy,
};
const email = "traveler@example.invalid",
  password = "  INERT_signup_123  ";
const payload = { email, password, confirmPassword: password };
const endpoint =
  GHUMNE_SUPABASE_ORIGIN +
  "/auth/v1/signup?redirect_to=" +
  encodeURIComponent(configuration.confirmationRedirect);
const network = vi.fn<typeof fetch>();
function request(
  body: unknown = payload,
  headers: Record<string, string> = {},
  url = GHUMNE_ORIGIN + SIGNUP_PATH,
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
  vi.stubEnv("GHUMNE_SIGNUP_CONFIGURATION", JSON.stringify(configuration));
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", GHUMNE_SUPABASE_ORIGIN);
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "sb_publishable_INERT_SIGNUP_ONLY",
  );
  vi.stubGlobal("fetch", network);
  network.mockResolvedValue(
    Response.json({
      id: "INERT_USER_ID",
      email,
      identities: [{ id: "INERT_IDENTITY" }],
    }),
  );
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("signup policy (mock configuration only)", () => {
  it("renders a held page with no password guidance or credential fields when policy is unknown", () => {
    vi.stubEnv("GHUMNE_SIGNUP_CONFIGURATION", undefined);
    const html = renderToStaticMarkup(createElement(SignupPage));
    expect(html).toContain("Registration is not open yet");
    expect(html).not.toContain('name="password"');
    expect(html).not.toContain("at least 12");
    expect(network).not.toHaveBeenCalled();
  });
  it("labels mock guidance and SSR-disables the form before JavaScript", () => {
    vi.stubEnv(
      "GHUMNE_SIGNUP_CONFIGURATION",
      JSON.stringify({ ...configuration, status: "mock" }),
    );
    const html = renderToStaticMarkup(createElement(SignupPage));
    expect(html).toContain("Local demonstration only");
    expect(html).toContain('disabled=""');
    expect(html).toContain("Enable JavaScript");
    expect(html).not.toContain("GHUMNE_SIGNUP_CONFIGURATION");
    expect(network).not.toHaveBeenCalled();
  });
  it("validates fields, trims email only and excludes confirmation/password metadata", () => {
    expect(
      parseSignupPayload({ ...payload, email: ` ${email} ` }, policy),
    ).toEqual({ email, password });
    expect(passwordGuidance(policy)).toContain(
      "at least 12 characters, including a digit",
    );
    expect(signupFieldErrors("bad", "short", "other", policy)).toHaveProperty(
      "email",
    );
    expect(
      signupFieldErrors(email, "longwithoutdigit", "longwithoutdigit", policy),
    ).toHaveProperty("password");
    expect(
      signupFieldErrors(email, password, "different", policy),
    ).toHaveProperty("confirmPassword");
  });
  it("handles code points and does not invent character rules when the reviewed policy has none", () => {
    const unicode = "🏔".repeat(12);
    const noGroups = { minLength: 12, requiredCharacters: [] };
    expect(signupFieldErrors(email, unicode, unicode, noGroups)).toEqual({});
    expect(
      signupFieldErrors(email, "🏔".repeat(6), "🏔".repeat(6), noGroups),
    ).toHaveProperty("password");
    expect(passwordGuidance(noGroups)).not.toContain("including");
  });
  it.each([
    null,
    [],
    {},
    { ...payload, role: "admin" },
    { ...payload, data: { role: "admin" } },
    { ...payload, next: "/" },
    { ...payload, password: "x".repeat(1025) },
    { ...payload, email: "bad" },
    { ...payload, confirmPassword: "mismatch" },
  ])("rejects invalid/extra fields %j", (value) => {
    expect(parseSignupPayload(value, policy)).toBeNull();
  });
  it.each([
    undefined,
    "Unknown",
    "{}",
    "x".repeat(8193),
    JSON.stringify({ ...configuration, status: "live" }),
    JSON.stringify({ ...configuration, projectRef: "other" }),
    JSON.stringify({ ...configuration, confirmationRequired: false }),
    JSON.stringify({
      ...configuration,
      confirmationRedirect: "https://evil.example/auth/confirm",
    }),
    JSON.stringify({ ...configuration, emailFlowReviewed: false }),
    JSON.stringify({
      ...configuration,
      passwordPolicy: { minLength: 0, requiredCharacters: [] },
    }),
  ])("holds unverified or malformed config", (value) => {
    vi.stubEnv("GHUMNE_SIGNUP_CONFIGURATION", value);
    expect(getSignupConfiguration()).toBeNull();
  });
});

describe("signup handler with intercepted SDK HTTP", () => {
  it("makes one signup-only call without role metadata, PKCE, cookies or returning private data", async () => {
    const response = await POST(
      request(payload, {
        cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT_OLD; preference=keep",
      }),
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ state: "check_email" });
    expect(network).toHaveBeenCalledOnce();
    const [url, init] = network.mock.calls[0]!;
    expect(String(url)).toBe(endpoint);
    const upstream = JSON.parse(String(init?.body));
    expect(upstream).toEqual({
      email,
      password,
      data: {},
      gotrue_meta_security: {},
      code_challenge: null,
      code_challenge_method: null,
    });
    expect(init).toMatchObject({
      method: "POST",
      cache: "no-store",
      redirect: "error",
    });
    expect(new Headers(init?.headers).has("cookie")).toBe(false);
    expect(response.cookies.getAll()).toEqual([]);
    for (const [name, value] of Object.entries(AUTH_HEADERS))
      expect(response.headers.get(name)).toBe(value);
  });
  it.each(["mock", "missing"])(
    "refuses actual signup in %s mode",
    async (status) => {
      vi.stubEnv(
        "GHUMNE_SIGNUP_CONFIGURATION",
        status === "mock"
          ? JSON.stringify({ ...configuration, status })
          : undefined,
      );
      expect((await POST(request())).status).toBe(503);
      expect(network).not.toHaveBeenCalled();
    },
  );
  it.each([
    { origin: "https://evil.example" },
    { origin: "null" },
    { origin: "" },
    { origin: "http://localhost:3000" },
    { origin: GHUMNE_ORIGIN, "sec-fetch-site": "cross-site" },
  ])("rejects Origin/CSRF failure %j", async (headers) => {
    expect(
      (await POST(request(payload, headers as Record<string, string>))).status,
    ).toBe(403);
    expect(network).not.toHaveBeenCalled();
  });
  it("requires the exact Origin to match the request URL", async () => {
    expect(
      (
        await POST(
          request(payload, {}, "https://untrusted.example/auth/signup"),
        )
      ).status,
    ).toBe(403);
    expect(network).not.toHaveBeenCalled();
  });
  it.each([
    [payload, { "content-type": "application/x-www-form-urlencoded" }, ""],
    [payload, { "content-length": "16385" }, ""],
    [payload, { "content-length": "bad" }, ""],
    ["{", {}, ""],
    ["x".repeat(16385), {}, ""],
    [{ ...payload, next: "//evil.example" }, {}, ""],
    [payload, {}, "?redirect_to=https://evil.example"],
    [payload, {}, "?next=/packages"],
  ] as const)(
    "rejects invalid body/content/query",
    async (body, headers, query) => {
      expect(
        (
          await POST(
            request(body, headers, GHUMNE_ORIGIN + SIGNUP_PATH + query),
          )
        ).status,
      ).toBe(400);
      expect(network).not.toHaveBeenCalled();
    },
  );
  it("never uses another Supabase project", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://other.supabase.co");
    expect((await POST(request())).status).toBe(503);
    expect(network).not.toHaveBeenCalled();
  });
  it.each([
    { id: "OBFUSCATED", identities: [] },
    {
      id: "EXISTING",
      identities: [],
      email_confirmed_at: "2026-10-22T00:00:00Z",
    },
    { code: "user_already_exists", msg: "PRIVATE_EMAIL" },
  ])("does not disclose existing-account ambiguity", async (body) => {
    network.mockResolvedValue(
      Response.json(body, { status: "code" in body ? 422 : 200 }),
    );
    const response = await POST(request());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ state: "check_email" });
    expect(response.cookies.getAll()).toEqual([]);
  });
  it.each([
    [400, { code: "weak_password", msg: password }],
    [429, { code: "over_email_send_rate_limit", msg: email }],
    [500, { code: "unexpected_failure", msg: "PRIVATE" }],
    [
      200,
      {
        id: "USER",
        access_token: "INERT_TOKEN",
        refresh_token: "INERT_REFRESH",
      },
    ],
    [200, { user: { id: "USER" }, session: {} }],
    [200, {}],
    [200, []],
    [200, null],
  ] as const)(
    "fails closed on unsafe/uncertain provider response",
    async (status, body) => {
      const logs = vi.spyOn(console, "error").mockImplementation(() => {});
      network.mockResolvedValue(Response.json(body, { status }));
      const response = await POST(request());
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ state: "unavailable" });
      expect(response.cookies.getAll()).toEqual([]);
      expect(network).toHaveBeenCalledOnce();
      expect(logs).not.toHaveBeenCalled();
      logs.mockRestore();
    },
  );
  it.each(["network", "malformed", "oversized"])(
    "does not retry %s outcomes",
    async (kind) => {
      if (kind === "network") network.mockRejectedValue(new Error(password));
      else
        network.mockResolvedValue(
          new Response(kind === "malformed" ? "broken" : "x".repeat(262145)),
        );
      const response = await POST(request());
      expect(response.status).toBe(503);
      expect(await response.text()).toBe('{"state":"unavailable"}');
      expect(network).toHaveBeenCalledOnce();
    },
  );
  it("GET cannot register and returns private headers", async () => {
    expect((await GET()).status).toBe(405);
    expect(network).not.toHaveBeenCalled();
  });
});

describe("separate signup capability and route privacy", () => {
  it.each([
    [endpoint, "GET"],
    [GHUMNE_SUPABASE_ORIGIN + "/auth/v1/token?grant_type=password", "POST"],
    [GHUMNE_SUPABASE_ORIGIN + "/auth/v1/verify", "POST"],
    [endpoint + "&extra=1", "POST"],
    [endpoint + "#private", "POST"],
    [endpoint.replace("enyfguwoqhcprqeuhain", "wrong"), "POST"],
    [
      endpoint.replace(
        encodeURIComponent(configuration.confirmationRedirect),
        encodeURIComponent("//evil.example"),
      ),
      "POST",
    ],
  ])("blocks other operations", async (url, method) => {
    await expect(createSignupFetch()(url, { method })).rejects.toThrow(
      "Registration unavailable",
    );
    expect(network).not.toHaveBeenCalled();
  });
  it("permits only one attempt per client, including overlapping calls", async () => {
    const send = createSignupFetch();
    const first = send(endpoint, { method: "POST" });
    await expect(send(endpoint, { method: "POST" })).rejects.toThrow(
      "Registration unavailable",
    );
    await first;
    expect(network).toHaveBeenCalledOnce();
  });
  it("does not broaden existing transports", async () => {
    await expect(
      createPasswordFetch()(endpoint, { method: "POST" }),
    ).rejects.toThrow();
    await expect(
      createAuthFetch(GHUMNE_SUPABASE_ORIGIN)(endpoint, { method: "POST" }),
    ).rejects.toThrow();
    expect(network).not.toHaveBeenCalled();
  });
  it("skips prior-session refresh, strips query input and emits privacy headers", async () => {
    const response = await proxy(
      new NextRequest(GHUMNE_ORIGIN + "/signup", {
        headers: { cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT_OLD" },
      }),
    );
    for (const [name, value] of Object.entries(AUTH_HEADERS))
      expect(response.headers.get(name)).toBe(value);
    for (const query of [
      "?next=//evil.example",
      "?password=PRIVATE",
      "?next=/&next=/packages",
    ]) {
      const clean = await proxy(
        new NextRequest(GHUMNE_ORIGIN + "/signup" + query),
      );
      expect(clean.status).toBe(303);
      expect(clean.headers.get("location")).toBe(GHUMNE_ORIGIN + "/signup");
    }
    expect(network).not.toHaveBeenCalled();
  });
  it("keeps the new configuration server-only and signup independent of profile/role writes", async () => {
    const form = await readFile("src/components/auth/signup-form.tsx", "utf8");
    expect(form).not.toMatch(
      /process\.env|console\.|localStorage|sessionStorage|dangerouslySetInnerHTML/,
    );
    const handler = await readFile("src/app/auth/signup/route.ts", "utf8");
    expect(handler).not.toMatch(
      /\.from\(|\.rpc\(|user_metadata|app_metadata|console\./,
    );
  });
});
