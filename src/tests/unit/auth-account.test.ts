import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { NextRequest } from "next/server";
import {
  AUTH_HEADERS,
  GHUMNE_ORIGIN,
  GHUMNE_SUPABASE_ORIGIN,
} from "@/features/auth/confirmation-policy";
import {
  ACCOUNT_PATH,
  PROFILE_PATH,
  LOGOUT_PATH,
  SIGNOUT_FENCE,
  displayNameError,
  parseProfileEdit,
} from "@/features/auth/account-policy";
vi.mock("server-only", () => ({}));
import { GET as accountGet } from "@/app/auth/account/route";
import {
  POST as profilePost,
  GET as profileGet,
} from "@/app/auth/account/profile/route";
import { POST as logoutPost, GET as logoutGet } from "@/app/auth/logout/route";
import { POST as loginPost } from "@/app/auth/login/route";
import { POST as confirmPost } from "@/app/auth/confirm/verify/route";
import { createAccountClient } from "@/lib/supabase/account-client";
import { accountOperationsEnabled } from "@/lib/supabase/account-configuration";
import { proxy } from "@/proxy";

const ID = "8c1f10df-ce8d-427a-a392-9cfcc0c230ef",
  OTHER = "daed68e9-9c55-4dfc-bba5-7a4d760db635",
  EMAIL = "traveler@example.invalid";
const TIME = "2026-10-22T12:00:00.123456+00:00",
  NEXT_TIME = "2026-10-22T12:01:00.654321+00:00";
const USER = {
  id: ID,
  email: EMAIL,
  aud: "authenticated",
  role: "authenticated",
  email_confirmed_at: TIME,
  created_at: TIME,
  app_metadata: {},
  user_metadata: { role: "admin" },
  is_anonymous: false,
};
const COOKIE_NAME = "sb-enyfguwoqhcprqeuhain-auth-token";
const jwt = (id = ID) =>
  [
    "eyJhbGciOiJIUzI1NiJ9",
    Buffer.from(
      JSON.stringify({
        iss: GHUMNE_SUPABASE_ORIGIN + "/auth/v1",
        sub: id,
        aud: "authenticated",
        exp: Math.floor(Date.now() / 1000) + 3600,
      }),
    ).toString("base64url"),
    "INERT_SIGNATURE",
  ].join(".");
const session = (expiresAt = Math.floor(Date.now() / 1000) + 3600) => ({
  access_token: jwt(),
  refresh_token: "INERT_ACCOUNT_REFRESH",
  expires_at: expiresAt,
  expires_in: 3600,
  token_type: "bearer",
  user: USER,
});
const cookie = (expiresAt?: number) =>
  COOKIE_NAME +
  "=base64-" +
  Buffer.from(JSON.stringify(session(expiresAt))).toString("base64url");
const revision = (id = ID, time = TIME) =>
  createHash("sha256")
    .update(id + "\0" + time)
    .digest("hex");
const edit = {
  displayName: "नेपाल यात्री 🏔",
  expectedUpdatedAt: TIME,
  revision: revision(),
};
const row = { id: ID, display_name: "Traveler", updated_at: TIME };
const network = vi.fn<typeof fetch>();
function request(
  path = ACCOUNT_PATH,
  body?: unknown,
  headers: Record<string, string> = {},
) {
  return new NextRequest(GHUMNE_ORIGIN + path, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      cookie: cookie(),
      origin: GHUMNE_ORIGIN,
      "content-type": "application/json",
      ...headers,
    },
    ...(body === undefined
      ? {}
      : { body: typeof body === "string" ? body : JSON.stringify(body) }),
  });
}
beforeEach(() => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", GHUMNE_SUPABASE_ORIGIN);
  vi.stubEnv(
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "sb_publishable_INERT_ACCOUNT_ONLY",
  );
  vi.stubEnv(
    "GHUMNE_ACCOUNT_CONFIGURATION",
    JSON.stringify({
      status: "reviewed",
      projectRef: "enyfguwoqhcprqeuhain",
      identityApiReviewed: true,
    }),
  );
  vi.stubGlobal("fetch", network);
  network.mockImplementation(async (input, init) => {
    const url = String(input);
    if (url.includes("/auth/v1/user")) return Response.json(USER);
    if (url.includes("grant_type=refresh_token"))
      return Response.json(session());
    if (url.includes("/rest/v1/profiles"))
      return Response.json(
        init?.method === "PATCH"
          ? [{ ...row, display_name: edit.displayName, updated_at: NEXT_TIME }]
          : [row],
      );
    if (url.includes("/auth/v1/logout?scope=local"))
      return new Response(null, { status: 204 });
    if (url.includes("grant_type=password")) return Response.json(session());
    throw new Error("Unexpected offline operation");
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("profile edit bounds and narrow DTO", () => {
  it("accepts Nepali/Unicode and exactly 100 code points, including empty optional names", () => {
    expect(parseProfileEdit(edit)).toEqual(edit);
    for (const name of ["", "नाम", "🏔".repeat(100)])
      expect(displayNameError(name)).toBeUndefined();
    expect(displayNameError("🏔".repeat(101))).toBeTruthy();
    expect(
      parseProfileEdit({ ...edit, displayName: "  यात्री  " })?.displayName,
    ).toBe("  यात्री  ");
  });
  it.each([
    "id",
    "email",
    "roles",
    "role",
    "avatar_url",
    "created_at",
    "updated_at",
    "scope",
    "next",
  ])("rejects unauthorized field %s", (key) =>
    expect(parseProfileEdit({ ...edit, [key]: "forbidden" })).toBeNull(),
  );
  it.each([
    null,
    [],
    {},
    { ...edit, displayName: "bad\nname" },
    { ...edit, displayName: 1 },
    { ...edit, expectedUpdatedAt: "yesterday" },
    { ...edit, revision: "wrong" },
  ])("rejects malformed updates", (body) =>
    expect(parseProfileEdit(body)).toBeNull(),
  );
  it.each([
    undefined,
    "Unknown",
    "{}",
    JSON.stringify({
      status: "mock",
      projectRef: "enyfguwoqhcprqeuhain",
      identityApiReviewed: true,
    }),
    JSON.stringify({
      status: "reviewed",
      projectRef: "other",
      identityApiReviewed: true,
    }),
  ])("keeps live operations held without reviewed configuration", (value) => {
    vi.stubEnv("GHUMNE_ACCOUNT_CONFIGURATION", value);
    expect(accountOperationsEnabled()).toBe(false);
  });
});

describe("request-scoped getUser authorization and RLS projection", () => {
  it("calls getUser before selecting exactly its owner, returns no IDs, roles or session data", async () => {
    const input = request();
    const expectedToken = JSON.parse(
      Buffer.from(
        input.cookies.get(COOKIE_NAME)!.value.slice("base64-".length),
        "base64url",
      ).toString("utf8"),
    ).access_token;
    const response = await accountGet(input);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      state: "ready",
      account: {
        email: EMAIL,
        emailConfirmed: true,
        displayName: "Traveler",
        updatedAt: TIME,
        revision: revision(),
      },
    });
    expect(network).toHaveBeenCalledTimes(2);
    expect(String(network.mock.calls[0]![0])).toBe(
      GHUMNE_SUPABASE_ORIGIN + "/auth/v1/user",
    );
    const url = new URL(String(network.mock.calls[1]![0]));
    expect(url.pathname).toBe("/rest/v1/profiles");
    expect(url.searchParams.get("id")).toBe("eq." + ID);
    expect(url.searchParams.get("select")).toBe("id,display_name,updated_at");
    expect(
      new Headers(network.mock.calls[1]![1]?.headers).get("authorization"),
    ).toBe("Bearer " + expectedToken);
    for (const [name, value] of Object.entries(AUTH_HEADERS))
      expect(response.headers.get(name)).toBe(value);
  });
  it("uses verified Auth identity rather than forged cookie user metadata", async () => {
    const forged = {
      ...session(),
      user: { ...USER, id: OTHER, user_metadata: { role: "admin" } },
    };
    const response = await accountGet(
      request(ACCOUNT_PATH, undefined, {
        cookie:
          COOKIE_NAME +
          "=base64-" +
          Buffer.from(JSON.stringify(forged)).toString("base64url"),
      }),
    );
    expect(response.status).toBe(200);
    expect(
      new URL(String(network.mock.calls[1]![0])).searchParams.get("id"),
    ).toBe("eq." + ID);
  });
  it("administrators still select only their own profile", async () => {
    network.mockResolvedValueOnce(
      Response.json({ ...USER, app_metadata: { role: "admin" } }),
    );
    expect((await accountGet(request())).status).toBe(200);
    expect(
      new URL(String(network.mock.calls[1]![0])).searchParams.get("id"),
    ).toBe("eq." + ID);
  });
  it.each(["anonymous", "fenced", "mock", "wrong-project"])(
    "does not fetch private records for %s",
    async (mode) => {
      if (mode === "mock") vi.stubEnv("GHUMNE_ACCOUNT_CONFIGURATION", "{}");
      if (mode === "wrong-project")
        vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://other.supabase.co");
      const r = request(ACCOUNT_PATH, undefined, {
        cookie:
          mode === "anonymous"
            ? ""
            : cookie() + (mode === "fenced" ? "; " + SIGNOUT_FENCE + "=1" : ""),
      });
      const response = await accountGet(r);
      expect(response.status).toBe(
        mode === "anonymous" || mode === "fenced" ? 401 : 503,
      );
      expect(network).not.toHaveBeenCalled();
    },
  );
  it.each([401, 403, 500])(
    "fails closed on getUser failure %s before any profile call",
    async (status) => {
      network.mockResolvedValue(
        Response.json(
          { code: "invalid_credentials", msg: "INERT_PRIVATE" },
          { status },
        ),
      );
      const response = await accountGet(request());
      expect(response.status).toBe(status >= 500 ? 503 : 401);
      expect(network).toHaveBeenCalledOnce();
      expect(await response.text()).not.toContain("INERT_PRIVATE");
    },
  );
  it.each([
    { ...USER, email_confirmed_at: null },
    { ...USER, is_anonymous: true },
  ])(
    "blocks unconfirmed/anonymous Auth identities before profile access",
    async (user) => {
      network.mockResolvedValue(Response.json(user));
      const response = await accountGet(request());
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({ state: "unconfirmed" });
      expect(network).toHaveBeenCalledOnce();
    },
  );
  it("does not create a missing profile", async () => {
    network
      .mockResolvedValueOnce(Response.json(USER))
      .mockResolvedValueOnce(Response.json([]));
    const response = await accountGet(request());
    expect(response.status).toBe(404);
    expect(network).toHaveBeenCalledTimes(2);
    expect(
      network.mock.calls.some(
        ([, i]) => i?.method === "POST" || i?.method === "PATCH",
      ),
    ).toBe(false);
  });
  it("refuses a foreign profile even if a provider projection unexpectedly includes it", async () => {
    network
      .mockResolvedValueOnce(Response.json(USER))
      .mockResolvedValueOnce(
        Response.json([{ ...row, id: OTHER, display_name: "PRIVATE_FOREIGN" }]),
      );
    const response = await accountGet(request());
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("PRIVATE_FOREIGN");
  });
  it("refreshes an expired stored session only through the gated, request-scoped transport", async () => {
    const response = await accountGet(
      request(ACCOUNT_PATH, undefined, { cookie: cookie(1) }),
    );
    expect(response.status).toBe(200);
    expect(String(network.mock.calls[0]![0])).toContain(
      "grant_type=refresh_token",
    );
    expect(response.cookies.getAll().some((c) => c.value)).toBe(true);
    expect(
      response.cookies
        .getAll()
        .every(
          (c) =>
            !c.domain && c.path === "/" && c.secure && c.sameSite === "lax",
        ),
    ).toBe(true);
  });
});

describe("self-only optimistic display-name edits", () => {
  it("reverifies getUser and PATCHes only display_name with verified ID and unchanged version condition", async () => {
    const response = await profilePost(request(PROFILE_PATH, edit));
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.account.displayName).toBe(edit.displayName);
    expect(data.account.updatedAt).toBe(NEXT_TIME);
    expect(network).toHaveBeenCalledTimes(3);
    const [url, init] = network.mock.calls[2]!;
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual({
      display_name: edit.displayName,
    });
    const params = new URL(String(url)).searchParams;
    expect(params.get("id")).toBe("eq." + ID);
    expect(params.get("updated_at")).toBe("eq." + TIME);
  });
  it.each([
    { ...edit, expectedUpdatedAt: NEXT_TIME },
    { ...edit, revision: revision(OTHER) },
  ])("rejects stale/cross-identity revisions before PATCH", async (body) => {
    const response = await profilePost(request(PROFILE_PATH, body));
    expect(response.status).toBe(409);
    expect(await response.json()).toEqual({ state: "conflict" });
    expect(network).toHaveBeenCalledTimes(2);
  });
  it("reports an update race when the version condition affects zero rows", async () => {
    network
      .mockResolvedValueOnce(Response.json(USER))
      .mockResolvedValueOnce(Response.json([row]))
      .mockResolvedValueOnce(Response.json([]));
    expect((await profilePost(request(PROFILE_PATH, edit))).status).toBe(409);
    expect(network).toHaveBeenCalledTimes(3);
  });
  it("never retries an uncertain PATCH", async () => {
    network
      .mockResolvedValueOnce(Response.json(USER))
      .mockResolvedValueOnce(Response.json([row]))
      .mockRejectedValueOnce(new Error("INERT_PRIVATE"));
    const response = await profilePost(request(PROFILE_PATH, edit));
    expect(response.status).toBe(503);
    expect(await response.text()).not.toContain("INERT_PRIVATE");
    expect(network).toHaveBeenCalledTimes(3);
  });
  it.each(["id", "email", "roles", "avatar_url", "created_at", "updated_at"])(
    "rejects forbidden field %s without Auth/profile calls",
    async (key) => {
      expect(
        (
          await profilePost(
            request(PROFILE_PATH, { ...edit, [key]: "forbidden" }),
          )
        ).status,
      ).toBe(400);
      expect(network).not.toHaveBeenCalled();
    },
  );
});

describe("current-session logout and cookie fences", () => {
  it("does not claim confirmed revocation for a nonstandard 200 provider response", async () => {
    network.mockResolvedValue(Response.json({ message: "INERT_PRIVATE" }));
    const response = await logoutPost(request(LOGOUT_PATH, {}));
    expect(await response.json()).toEqual({
      state: "local_signed_out",
      next: "/login",
    });
    expect(network).toHaveBeenCalledOnce();
  });
  it("failed sign-in never removes an existing server signout fence", async () => {
    network.mockResolvedValue(
      Response.json(
        { error_code: "invalid_credentials", msg: "Sign-in failed" },
        { status: 401 },
      ),
    );
    const response = await loginPost(
      request(
        "/auth/login",
        { email: EMAIL, password: "INERT_password", next: "/" },
        { cookie: SIGNOUT_FENCE + "=1" },
      ),
    );
    expect(response.status).toBe(401);
    expect(response.cookies.get(SIGNOUT_FENCE)).toBeUndefined();
  });
  it("explicit successful email confirmation can remove the server signout fence", async () => {
    network.mockResolvedValue(Response.json(session()));
    const response = await confirmPost(
      request(
        "/auth/confirm/verify",
        { token_hash: "a".repeat(64), type: "email", next: "/packages" },
        { cookie: SIGNOUT_FENCE + "=1" },
      ),
    );
    expect(response.status).toBe(200);
    expect(response.cookies.get(SIGNOUT_FENCE)).toMatchObject({
      value: "",
      maxAge: 0,
      httpOnly: true,
    });
  });
  it("explicitly requests local scope, deletes only Ghumne base/chunks and sets a host-only HttpOnly fence", async () => {
    const response = await logoutPost(
      request(
        LOGOUT_PATH,
        {},
        {
          cookie:
            cookie() +
            "; " +
            COOKIE_NAME +
            ".1=INERT_OLD; preference=keep; sb-other-auth-token=keep",
        },
      ),
    );
    expect(await response.json()).toEqual({
      state: "signed_out",
      next: "/login",
    });
    expect(network).toHaveBeenCalledOnce();
    expect(String(network.mock.calls[0]![0])).toBe(
      GHUMNE_SUPABASE_ORIGIN + "/auth/v1/logout?scope=local",
    );
    for (const name of [COOKIE_NAME, COOKIE_NAME + ".1"])
      expect(response.cookies.get(name)).toMatchObject({
        value: "",
        maxAge: 0,
        path: "/",
        sameSite: "lax",
        secure: true,
      });
    expect(response.cookies.get(SIGNOUT_FENCE)).toMatchObject({
      value: "1",
      httpOnly: true,
      secure: true,
      path: "/",
      sameSite: "lax",
    });
    expect(response.cookies.get("preference")).toBeUndefined();
    expect(response.cookies.get("sb-other-auth-token")).toBeUndefined();
    expect(response.headers.get("set-cookie")).not.toContain("Domain=");
  });
  it.each(["absent", "corrupt", "expired", "unconfigured", "outage"])(
    "clears locally without claiming provider revocation: %s",
    async (mode) => {
      const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
      const error = vi.spyOn(console, "error").mockImplementation(() => {});
      if (mode === "unconfigured")
        vi.stubEnv("GHUMNE_ACCOUNT_CONFIGURATION", undefined);
      if (mode === "outage")
        network.mockRejectedValue(new Error("INERT_PRIVATE"));
      const c =
        mode === "absent"
          ? "preference=keep"
          : mode === "corrupt"
            ? COOKIE_NAME + "=INERT_PRIVATE"
            : mode === "expired"
              ? cookie(1)
              : cookie();
      const response = await logoutPost(
        request(LOGOUT_PATH, {}, { cookie: c }),
      );
      expect(await response.json()).toEqual({
        state: "local_signed_out",
        next: "/login",
      });
      expect(response.cookies.get(SIGNOUT_FENCE)?.value).toBe("1");
      expect(network.mock.calls.length).toBe(mode === "outage" ? 1 : 0);
      expect(JSON.stringify([warn.mock.calls, error.mock.calls])).not.toContain(
        "INERT_PRIVATE",
      );
    },
  );
  it("blocks a late refreshed cookie using the server fence, even with a still-valid JWT", async () => {
    const response = await accountGet(
      request(ACCOUNT_PATH, undefined, {
        cookie: cookie() + "; " + SIGNOUT_FENCE + "=1",
      }),
    );
    expect(response.status).toBe(401);
    expect(network).not.toHaveBeenCalled();
    expect(
      (
        await profilePost(
          request(PROFILE_PATH, edit, {
            cookie: cookie() + "; " + SIGNOUT_FENCE + "=1",
          }),
        )
      ).status,
    ).toBe(401);
    expect(network).not.toHaveBeenCalled();
  });
  it("only a validated successful password login clears an existing signout fence", async () => {
    const response = await loginPost(
      request(
        "/auth/login",
        { email: EMAIL, password: "INERT_password", next: "/" },
        { cookie: SIGNOUT_FENCE + "=1" },
      ),
    );
    expect(response.status).toBe(200);
    expect(response.cookies.get(SIGNOUT_FENCE)).toMatchObject({
      value: "",
      maxAge: 0,
      httpOnly: true,
    });
  });
  it.each(["scope", "redirect", "next", "userId", "token"])(
    "rejects client-supplied logout %s and emits no cookie changes",
    async (key) => {
      const response = await logoutPost(
        request(LOGOUT_PATH, { [key]: "forbidden" }),
      );
      expect(response.status).toBe(400);
      expect(response.cookies.getAll()).toEqual([]);
      expect(network).not.toHaveBeenCalled();
    },
  );
});

describe("account transport and route security", () => {
  it("prevents public proxy refresh after logout even if a delayed response restored an Auth cookie", async () => {
    const response = await proxy(
      request("/packages", undefined, {
        cookie: cookie(1) + "; " + SIGNOUT_FENCE + "=1",
      }),
    );
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(network).not.toHaveBeenCalled();
  });
  it.each([PROFILE_PATH, LOGOUT_PATH])(
    "rejects CSRF, malformed input and URL redirects for %s",
    async (path) => {
      const handler = path === PROFILE_PATH ? profilePost : logoutPost;
      const invalidHeaders: Record<string, string>[] = [
        { origin: "https://evil.example" },
        { "sec-fetch-site": "cross-site" },
      ];
      for (const headers of invalidHeaders) {
        expect((await handler(request(path, {}, headers))).status).toBe(403);
      }
      expect(
        (await handler(request(path + "?next=//evil.example", {}))).status,
      ).toBe(400);
      expect((await handler(request(path, "{"))).status).toBe(400);
      expect((await handler(request(path, "x".repeat(16385)))).status).toBe(
        400,
      );
      expect(network).not.toHaveBeenCalled();
    },
  );
  it("GET logout/profile cannot change cookies or data", async () => {
    for (const fn of [logoutGet, profileGet]) {
      const response = await fn();
      expect(response.status).toBe(405);
      expect(response.cookies.getAll()).toEqual([]);
    }
    expect(network).not.toHaveBeenCalled();
  });
  it("a profile capability is closed until getUser authorizes the owner", async () => {
    const connection = createAccountClient(request());
    const result = await connection.client
      .from("profiles")
      .select("id,display_name,updated_at")
      .eq("id", ID)
      .maybeSingle();
    expect(result.error).toBeTruthy();
    expect(network).not.toHaveBeenCalled();
  });
  it.each(["foreign", "avatar", "delete"])(
    "refuses unrelated profile operation %s even after authorization",
    async (mode) => {
      const connection = createAccountClient(request());
      connection.allowOwnProfile(ID);
      const result =
        mode === "foreign"
          ? await connection.client
              .from("profiles")
              .select("id,display_name,updated_at")
              .eq("id", OTHER)
              .maybeSingle()
          : mode === "avatar"
            ? await connection.client
                .from("profiles")
                .select("avatar_url")
                .eq("id", ID)
                .maybeSingle()
            : await connection.client.from("profiles").delete().eq("id", ID);
      expect(result.error).toBeTruthy();
      expect(network).not.toHaveBeenCalled();
    },
  );
  it("keeps account shell private and prevents proxy refresh even when it has session cookies", async () => {
    const response = await proxy(request("/account"));
    for (const [name, value] of Object.entries(AUTH_HEADERS))
      expect(response.headers.get(name)).toBe(value);
    expect(network).not.toHaveBeenCalled();
    const clean = await proxy(request("/account?next=//evil.example"));
    expect(clean.status).toBe(303);
    expect(clean.headers.get("location")).toBe(GHUMNE_ORIGIN + "/account");
  });
});
