import { NextRequest } from "next/server";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AUTH_HEADERS,
  GHUMNE_ORIGIN,
  GHUMNE_SUPABASE_ORIGIN,
  VERIFY_PATH,
  isConfirmationOrigin,
  parseConfirmationFragment,
  parseConfirmationPayload,
  safeConfirmationNext,
} from "../../features/auth/confirmation-policy";

vi.mock("server-only", () => ({}));
import { POST, GET } from "../../app/auth/confirm/verify/route";
import { proxy } from "../../proxy";
import { createAuthFetch } from "../../lib/supabase/auth-fetch";
import { isCurrentConfirmedSession } from "../../lib/supabase/session-response";

const HASH = "INERT_confirmation_hash_" + "a".repeat(42);
const USER = {
  id: "daed68e9-9c55-4dfc-bba5-7a4d760db635",
  aud: "authenticated",
  role: "authenticated",
  email: "offline@example.invalid",
  created_at: "2026-10-22T00:00:00Z",
  email_confirmed_at: "2026-10-22T00:01:00Z",
  app_metadata: { provider: "email", providers: ["email"] },
  user_metadata: {},
  identities: [],
};
const token = [
  Buffer.from('{"alg":"HS256","typ":"JWT"}').toString("base64url"),
  Buffer.from(
    JSON.stringify({
      sub: USER.id,
      role: "authenticated",
      aud: "authenticated",
      iss: GHUMNE_SUPABASE_ORIGIN + "/auth/v1",
      exp: Math.floor(Date.now() / 1000) + 3600,
    }),
  ).toString("base64url"),
  "INERT_NOT_A_SIGNATURE",
].join(".");
const SESSION = {
  access_token: token,
  refresh_token: "INERT_REFRESH_CANARY",
  expires_in: 3600,
  token_type: "bearer" as const,
  user: USER,
};
const network = vi.fn<typeof fetch>();

function request(
  body: unknown = { token_hash: HASH, type: "email", next: "/packages" },
  origin = GHUMNE_ORIGIN,
  extra: Record<string, string> = {},
  url = GHUMNE_ORIGIN + VERIFY_PATH,
) {
  return new NextRequest(url, {
    method: "POST",
    headers: { origin, "content-type": "application/json", ...extra },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}
beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", GHUMNE_SUPABASE_ORIGIN);
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "sb_publishable_INERT_OFFLINE_ONLY",
  );
  vi.stubGlobal("fetch", network);
  network.mockResolvedValue(Response.json(SESSION));
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});

describe("confirmation redirect and fragment policy", () => {
  it("keeps proposed email secrets in fragments with fixed trusted destinations", () => {
    for (const [file, origin] of [
      ["confirm-signup.html", GHUMNE_ORIGIN],
      ["confirm-signup-local.html", "http://localhost:3000"],
    ]) {
      const template = readFileSync(
        "supabase/auth-api/templates/" + file,
        "utf8",
      );
      expect(template).not.toContain(".RedirectTo");
      expect(template).not.toContain(".ConfirmationURL");
      const href = template
        .match(/href="([^"]+)"/)![1]!
        .replaceAll("&amp;", "&")
        .replace("{{ .TokenHash }}", HASH);
      const url = new URL(href);
      expect(url.origin).toBe(origin);
      expect(url.pathname).toBe("/auth/confirm");
      expect(url.search).toBe("");
      expect(parseConfirmationFragment(url.hash)).toEqual({
        token_hash: HASH,
        type: "email",
        next: "/packages",
      });
    }
  });
  it.each(["/", "/packages"])(
    "permits only an existing local destination %s",
    (next) => {
      expect(safeConfirmationNext(next)).toBe(next);
      expect(
        parseConfirmationFragment(
          `#token_hash=${HASH}&type=email&next=${encodeURIComponent(next)}`,
        )?.next,
      ).toBe(next);
    },
  );
  it.each([
    "https://evil.example",
    "https://ghumnenp.vercel.app/",
    "//evil.example",
    "/\\evil.example",
    "/%2f%2fevil.example",
    "%2fpackages",
    "/packages?next=evil",
    "/packages#secret",
    " /packages",
    "/packages\r\nLocation:evil",
    "javascript:alert(1)",
    "/auth/confirm",
    "/api/delete",
    {},
    ["/"],
  ])("rejects redirect input %j", (next) => {
    expect(safeConfirmationNext(next)).toBeNull();
    expect(
      parseConfirmationPayload({ token_hash: HASH, type: "email", next }),
    ).toBeNull();
  });
  it("validates opaque bounded tokens, type and duplicate/unexpected fields", () => {
    for (const hash of [
      "",
      "x".repeat(31),
      "x".repeat(257),
      "<script>".repeat(8),
      "a b".repeat(20),
    ])
      expect(
        parseConfirmationPayload({ token_hash: hash, type: "email" }),
      ).toBeNull();
    for (const fragment of [
      "",
      `#token_hash=${HASH}&type=recovery`,
      `#token_hash=${HASH}&type=email&type=email`,
      `#token_hash=${HASH}&type=email&redirect_to=//evil`,
      `#token=${HASH}&type=email`,
    ])
      expect(parseConfirmationFragment(fragment)).toBeNull();
    expect(parseConfirmationFragment(`#token_hash=${HASH}&type=email`)).toEqual(
      { token_hash: HASH, type: "email", next: "/packages" },
    );
  });
  it("allows canonical HTTPS and development-only exact loopback", () => {
    expect(isConfirmationOrigin(GHUMNE_ORIGIN, true)).toBe(true);
    expect(isConfirmationOrigin("http://localhost:3000", false)).toBe(true);
    for (const o of [
      null,
      "null",
      "https://ghumnenp.vercel.app.evil.example",
      "http://localhost:3000",
      "http://127.0.0.1:3000",
      "https://preview.vercel.app",
    ])
      expect(isConfirmationOrigin(o, true)).toBe(false);
  });
});

describe("actual SSR confirmation route with offline fetch only", () => {
  it("does not refresh an old session and deletes stale cookie chunks only after success", async () => {
    const req = request(undefined, GHUMNE_ORIGIN, {
      cookie:
        "sb-enyfguwoqhcprqeuhain-auth-token.0=INERT_OLD_PRIVATE; sb-enyfguwoqhcprqeuhain-auth-token.1=INERT_OLD_PRIVATE; preference=keep",
    });
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {}),
      log = vi.spyOn(console, "error").mockImplementation(() => {});
    const r = await POST(req);
    expect(r.status).toBe(200);
    expect(network).toHaveBeenCalledOnce();
    expect(String(network.mock.calls[0]![0])).toBe(
      GHUMNE_SUPABASE_ORIGIN + "/auth/v1/verify",
    );
    expect(r.cookies.get("sb-enyfguwoqhcprqeuhain-auth-token.0")?.maxAge).toBe(
      0,
    );
    expect(r.cookies.get("sb-enyfguwoqhcprqeuhain-auth-token.1")?.maxAge).toBe(
      0,
    );
    expect(r.cookies.get("preference")).toBeUndefined();
    expect(warn).not.toHaveBeenCalled();
    expect(log).not.toHaveBeenCalled();
  });
  it("uses exactly one Auth verify POST and sets staged host-only session cookies", async () => {
    const r = await POST(request());
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ state: "confirmed", next: "/packages" });
    expect(network).toHaveBeenCalledTimes(1);
    const [url, init] = network.mock.calls[0]!;
    expect(String(url)).toBe(GHUMNE_SUPABASE_ORIGIN + "/auth/v1/verify");
    expect(init).toMatchObject({
      method: "POST",
      cache: "no-store",
      redirect: "error",
    });
    expect(JSON.parse(String(init?.body))).toMatchObject({
      token_hash: HASH,
      type: "email",
    });
    expect(r.cookies.getAll().length).toBeGreaterThan(0);
    expect(
      r.cookies
        .getAll()
        .some(
          (c) =>
            c.name.startsWith("sb-enyfguwoqhcprqeuhain-auth-token") && c.value,
        ),
    ).toBe(true);
    for (const c of r.cookies.getAll()) {
      expect(c.secure).toBe(true);
      expect(c.sameSite).toBe("lax");
      expect(c.path).toBe("/");
      expect(c.domain).toBeUndefined();
    }
    for (const [k, v] of Object.entries(AUTH_HEADERS))
      expect(r.headers.get(k)).toBe(v);
  });
  it.each([
    ["otp_expired", 410, "expired"],
    ["access_denied", 400, "invalid"],
    ["validation_failed", 400, "invalid"],
    ["unknown_error", 503, "unavailable"],
  ])(
    "redacts %s and never sets failure cookies",
    async (code, status, state) => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {}),
        warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      network.mockResolvedValue(
        Response.json({ error_code: code, msg: HASH + token }, { status: 400 }),
      );
      const r = await POST(request());
      expect(r.status).toBe(status);
      expect(await r.json()).toEqual({ state });
      expect(r.cookies.getAll()).toEqual([]);
      expect(network).toHaveBeenCalledOnce();
      expect(log).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
    },
  );
  it("does not retry uncertain network failures or reflect exception details", async () => {
    network.mockRejectedValue(new Error(HASH + "INERT_PRIVATE_ERROR"));
    const r = await POST(request());
    expect(r.status).toBe(503);
    expect(await r.text()).toBe('{"state":"unavailable"}');
    expect(network).toHaveBeenCalledOnce();
    expect(r.cookies.getAll()).toEqual([]);
  });
  it("discards session cookies on an incomplete successful Auth response", async () => {
    network.mockResolvedValue(
      Response.json({
        ...SESSION,
        user: { ...USER, email_confirmed_at: null },
      }),
    );
    const r = await POST(request());
    expect(r.status).toBe(503);
    expect(r.cookies.getAll()).toEqual([]);
  });
  it("never contacts a different Supabase target", async () => {
    vi.stubEnv(
      "NEXT_PUBLIC_SUPABASE_URL",
      "https://another-project.supabase.co",
    );
    const r = await POST(request());
    expect(r.status).toBe(503);
    expect(network).not.toHaveBeenCalled();
  });
  it.each([
    "malformed-token",
    "expired-jwt",
    "expired-session",
    "expired-duration",
    "wrong-subject",
    "wrong-issuer",
    "wrong-audience",
    "future-not-before",
    "missing-refresh",
    "missing-user",
    "invalid-confirmation",
    "wrong-token-type",
  ])("discards staged cookies for %s confirmation responses", async (mode) => {
    const claims = JSON.parse(
      Buffer.from(token.split(".")[1]!, "base64url").toString("utf8"),
    );
    const patch =
      mode === "expired-jwt"
        ? { exp: 1 }
        : mode === "wrong-subject"
          ? { sub: "8c1f10df-ce8d-427a-a392-9cfcc0c230ef" }
          : mode === "wrong-issuer"
            ? { iss: "https://example.invalid/auth/v1" }
            : mode === "wrong-audience"
              ? { aud: "anon" }
              : mode === "future-not-before"
                ? { nbf: Math.floor(Date.now() / 1000) + 3600 }
                : {};
    const alteredToken = [
      token.split(".")[0],
      Buffer.from(JSON.stringify({ ...claims, ...patch })).toString(
        "base64url",
      ),
      token.split(".")[2],
    ].join(".");
    network.mockResolvedValue(
      Response.json({
        ...SESSION,
        access_token:
          mode === "malformed-token" ? "INERT_BROKEN" : alteredToken,
        ...(mode === "expired-session" ? { expires_at: 1 } : {}),
        ...(mode === "expired-duration" ? { expires_in: -3600 } : {}),
        ...(mode === "missing-refresh" ? { refresh_token: "" } : {}),
        ...(mode === "missing-user" ? { user: null } : {}),
        ...(mode === "invalid-confirmation"
          ? { user: { ...USER, email_confirmed_at: "INERT_INVALID_DATE" } }
          : {}),
        ...(mode === "wrong-token-type" ? { token_type: "INERT_INVALID" } : {}),
      }),
    );
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const r = await POST(
      request(undefined, GHUMNE_ORIGIN, {
        cookie:
          "sb-enyfguwoqhcprqeuhain-auth-token=INERT_OLD; ghumne-account-signed-out=1; preference=keep",
      }),
    );
    expect(r.status).toBe(503);
    expect(await r.json()).toEqual({ state: "unavailable" });
    expect(r.cookies.getAll()).toEqual([]);
    expect(network).toHaveBeenCalledOnce();
    expect(log).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
  });
  it("rejects a mismatched SDK user/session pair and an independently expired SDK session", () => {
    const current = {
      ...SESSION,
      expires_at: Math.floor(Date.now() / 1000) + 3600,
    };
    expect(isCurrentConfirmedSession(USER, current)).toBe(true);
    expect(
      isCurrentConfirmedSession(
        { ...USER, id: "8c1f10df-ce8d-427a-a392-9cfcc0c230ef" },
        current,
      ),
    ).toBe(false);
    expect(isCurrentConfirmedSession(USER, { ...current, expires_at: 1 })).toBe(
      false,
    );
  });
  it("never accepts a private key in public configuration", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_secret_INERT_ONLY");
    const r = await POST(request());
    expect(r.status).toBe(503);
    expect(network).not.toHaveBeenCalled();
    expect(await r.text()).not.toContain("sb_secret");
  });
  it.each([
    null,
    "null",
    "https://evil.example",
    "https://ghumnenp.vercel.app.evil.example",
    "http://localhost:3000",
  ])("rejects missing/foreign Origin %s before Auth", async (origin) => {
    const req = request();
    if (origin === null) req.headers.delete("origin");
    else req.headers.set("origin", origin);
    expect((await POST(req)).status).toBe(403);
    expect(network).not.toHaveBeenCalled();
  });
  it("rejects cross-site and mismatching request origins despite spoofed Origin", async () => {
    expect(
      (
        await POST(
          request(undefined, GHUMNE_ORIGIN, { "sec-fetch-site": "cross-site" }),
        )
      ).status,
    ).toBe(403);
    expect(
      (
        await POST(
          request(
            undefined,
            GHUMNE_ORIGIN,
            {},
            "https://evil.example" + VERIFY_PATH,
          ),
        )
      ).status,
    ).toBe(403);
    expect(network).not.toHaveBeenCalled();
  });
  it("permits local dev confirmation and makes cookies non-Secure only there", async () => {
    vi.stubEnv("NODE_ENV", "development");
    const r = await POST(
      request(
        undefined,
        "http://localhost:3000",
        {},
        "http://localhost:3000" + VERIFY_PATH,
      ),
    );
    expect(r.status).toBe(200);
    expect(r.cookies.getAll().every((c) => !c.secure)).toBe(true);
  });
  it.each([
    "bad-json",
    "oversized",
    "wrong-content-type",
    "query",
    "invalid-token",
    "unsafe-next",
    "wrong-type",
    "extra-key",
  ])("rejects %s before verification", async (mode) => {
    const p = { token_hash: HASH, type: "email", next: "/packages" };
    let req;
    if (mode === "bad-json") req = request("{");
    else if (mode === "oversized") req = request("x".repeat(2049));
    else if (mode === "wrong-content-type")
      req = request(p, GHUMNE_ORIGIN, { "content-type": "text/plain" });
    else if (mode === "query")
      req = request(
        p,
        GHUMNE_ORIGIN,
        {},
        GHUMNE_ORIGIN + VERIFY_PATH + "?token_hash=" + HASH,
      );
    else
      req = request({
        ...p,
        ...(mode === "invalid-token"
          ? { token_hash: "x" }
          : mode === "unsafe-next"
            ? { next: "//evil.example" }
            : mode === "wrong-type"
              ? { type: "recovery" }
              : { email: "private@example.invalid" }),
      });
    const r = await POST(req);
    expect(r.status).toBe(400);
    expect(await r.text()).toBe('{"state":"invalid"}');
    expect(network).not.toHaveBeenCalled();
  });
  it("does not verify a GET or HEAD link-preview request", async () => {
    const r = await GET();
    expect(r.status).toBe(405);
    expect(r.headers.get("allow")).toBe("POST");
    expect(network).not.toHaveBeenCalled();
  });
});

describe("actual SSR session proxy with offline fetch only", () => {
  function expiredSessionRequest() {
    const expiredToken = [
      token.split(".")[0],
      Buffer.from(JSON.stringify({ sub: USER.id, exp: 1 })).toString(
        "base64url",
      ),
      "INERT_OLD_SIGNATURE",
    ].join(".");
    const cookie =
      "base64-" +
      Buffer.from(
        JSON.stringify({
          ...SESSION,
          access_token: expiredToken,
          expires_at: 1,
        }),
      ).toString("base64url");
    return new NextRequest(GHUMNE_ORIGIN + "/packages", {
      headers: { cookie: "sb-enyfguwoqhcprqeuhain-auth-token=" + cookie },
    });
  }
  it("persists refreshed cookies for browser and downstream requests without exposing session data in content", async () => {
    const response = await proxy(expiredSessionRequest());
    expect(network).toHaveBeenCalled();
    expect(String(network.mock.calls[0]![0])).toContain(
      "/auth/v1/token?grant_type=refresh_token",
    );
    const cookies = response.cookies.getAll();
    expect(cookies.some((c) => c.value && c.maxAge !== 0)).toBe(true);
    expect(
      cookies.every((c) => c.secure && c.sameSite === "lax" && !c.domain),
    ).toBe(true);
    expect(response.headers.get("x-middleware-request-cookie")).toContain(
      "sb-enyfguwoqhcprqeuhain-auth-token=",
    );
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(await response.text()).not.toContain(SESSION.refresh_token);
  });
  it("does not leak upstream failure details through SDK logging during session refresh", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    network.mockImplementation(async () =>
      Response.json(
        {
          error_code: "refresh_token_not_found",
          msg: "INERT_PRIVATE_UPSTREAM_CANARY",
        },
        { status: 400 },
      ),
    );
    const response = await proxy(expiredSessionRequest());
    await Promise.resolve();
    expect(response.status).toBe(200);
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(
      JSON.stringify([...log.mock.calls, ...warn.mock.calls]),
    ).not.toContain("INERT_PRIVATE_UPSTREAM_CANARY");
    expect(await response.text()).not.toContain(
      "INERT_PRIVATE_UPSTREAM_CANARY",
    );
  });
  it("treats corrupt session cookies as absent without logging their contents or making Auth calls", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const cookie =
      "base64-" +
      Buffer.from("INERT_PRIVATE_CORRUPT_COOKIE").toString("base64url");
    const response = await proxy(
      new NextRequest(GHUMNE_ORIGIN + "/packages", {
        headers: { cookie: "sb-enyfguwoqhcprqeuhain-auth-token=" + cookie },
      }),
    );
    await Promise.resolve();
    expect(network).not.toHaveBeenCalled();
    expect(response.status).toBe(200);
    expect(
      JSON.stringify([...log.mock.calls, ...warn.mock.calls]),
    ).not.toContain("INERT_PRIVATE_CORRUPT_COOKIE");
  });
});

describe("redacted Auth transport", () => {
  const fetchAuth = createAuthFetch(GHUMNE_SUPABASE_ORIGIN);
  it.each([
    "https://evil.example/auth/v1/user",
    GHUMNE_SUPABASE_ORIGIN + "/rest/v1/profiles",
    GHUMNE_SUPABASE_ORIGIN + "/auth/v1/user?access_token=INERT_SECRET",
    GHUMNE_SUPABASE_ORIGIN + "/auth/v1/admin/users",
  ])("blocks unexpected SDK destination/operation %s", async (url) => {
    await expect(fetchAuth(url)).rejects.toThrow(
      "Authentication transport unavailable",
    );
    expect(network).not.toHaveBeenCalled();
  });
  it("redacts all upstream error fields and unknown codes while preserving failure status", async () => {
    network.mockResolvedValue(
      Response.json(
        {
          code: "INERT_PRIVATE_CODE",
          message: HASH,
          details: SESSION,
          msg: token,
        },
        { status: 401 },
      ),
    );
    const r = await fetchAuth(GHUMNE_SUPABASE_ORIGIN + "/auth/v1/user");
    expect(r.status).toBe(401);
    expect(await r.json()).toEqual({
      code: "unknown_error",
      error_code: "unknown_error",
      msg: "Authentication request failed",
    });
  });
  it("preserves a nonretryable failure status when its upstream body is malformed", async () => {
    network.mockResolvedValue(
      new Response("INERT_PRIVATE_BROKEN_JSON", { status: 400 }),
    );
    const r = await fetchAuth(GHUMNE_SUPABASE_ORIGIN + "/auth/v1/user");
    expect(r.status).toBe(400);
    expect(await r.text()).not.toContain("INERT_PRIVATE_BROKEN_JSON");
  });
  it.each([
    "not-json-INERT_PRIVATE",
    JSON.stringify("INERT_PRIVATE"),
    "x".repeat(262_145),
  ])(
    "redacts malformed/primitive/oversized successful Auth responses",
    async (body) => {
      network.mockResolvedValue(new Response(body));
      await expect(
        fetchAuth(GHUMNE_SUPABASE_ORIGIN + "/auth/v1/user"),
      ).rejects.toThrow("Authentication transport unavailable");
    },
  );
  it("never retries a transport failure or exposes its raw exception", async () => {
    network.mockRejectedValue(new Error(HASH));
    await expect(
      fetchAuth(GHUMNE_SUPABASE_ORIGIN + "/auth/v1/user"),
    ).rejects.toThrow("Authentication transport unavailable");
    expect(network).toHaveBeenCalledOnce();
  });
});
