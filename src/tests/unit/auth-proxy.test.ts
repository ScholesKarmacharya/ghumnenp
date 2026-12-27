import { NextRequest, NextResponse } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AUTH_HEADERS,
  GHUMNE_SUPABASE_ORIGIN,
} from "../../features/auth/confirmation-policy";
const sdk = vi.hoisted(() => ({ update: vi.fn() }));
vi.mock("../../lib/supabase/proxy", () => ({
  updateSupabaseSession: sdk.update,
}));
import { proxy } from "../../proxy";
beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", GHUMNE_SUPABASE_ORIGIN);
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "sb_publishable_INERT");
  sdk.update.mockImplementation(() => NextResponse.next());
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetAllMocks();
});
describe("wired Next16 session proxy", () => {
  it("preserves anonymous public requests without an Auth call", async () => {
    for (const path of [
      "/",
      "/packages",
      "/agencies/example/packages/example",
    ]) {
      const r = await proxy(new NextRequest("http://localhost:3000" + path));
      expect(r.status).toBe(200);
    }
    expect(sdk.update).not.toHaveBeenCalled();
  });
  it("does not require Supabase configuration for anonymous discovery", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", undefined);
    expect(
      (await proxy(new NextRequest("http://localhost:3000/"))).status,
    ).toBe(200);
    expect(sdk.update).not.toHaveBeenCalled();
  });
  it("refreshes only this project's exact/chunked session cookies", async () => {
    for (const name of [
      "sb-enyfguwoqhcprqeuhain-auth-token",
      "sb-enyfguwoqhcprqeuhain-auth-token.0",
    ]) {
      const r = await proxy(
        new NextRequest("http://localhost:3000/packages", {
          headers: { cookie: `${name}=INERT` },
        }),
      );
      expect(r.headers.get("cache-control")).toBe(
        AUTH_HEADERS["Cache-Control"],
      );
    }
    expect(sdk.update).toHaveBeenCalledTimes(2);
    await proxy(
      new NextRequest("http://localhost:3000/", {
        headers: {
          cookie:
            "sb-other-auth-token=INERT; sb-enyfguwoqhcprqeuhain-auth-token.not-a-chunk=INERT",
        },
      }),
    );
    expect(sdk.update).toHaveBeenCalledTimes(2);
  });
  it("never refreshes prior cookies on confirmation, previews or verification POST", async () => {
    for (const path of ["/auth/confirm", "/auth/confirm/verify"]) {
      const r = await proxy(
        new NextRequest("http://localhost:3000" + path, {
          headers: { cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT" },
        }),
      );
      expect(r.headers.get("referrer-policy")).toBe("no-referrer");
    }
    expect(sdk.update).not.toHaveBeenCalled();
  });
  it("keeps refreshed session cookies host-only, secure on HTTPS and preserves stale-chunk deletion", async () => {
    sdk.update.mockImplementation(() => {
      const response = NextResponse.next();
      response.cookies.set("sb-enyfguwoqhcprqeuhain-auth-token", "INERT", {
        domain: "vercel.app",
        path: "/packages",
        sameSite: "none",
        secure: false,
      });
      response.cookies.set("sb-enyfguwoqhcprqeuhain-auth-token.1", "", {
        maxAge: 0,
      });
      return response;
    });
    const response = await proxy(
      new NextRequest("https://ghumnenp.vercel.app/packages", {
        headers: { cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT" },
      }),
    );
    expect(
      response.cookies.get("sb-enyfguwoqhcprqeuhain-auth-token"),
    ).toMatchObject({
      value: "INERT",
      secure: true,
      sameSite: "lax",
      path: "/",
    });
    expect(response.headers.get("set-cookie")).not.toContain("Domain=");
    expect(
      response.cookies.get("sb-enyfguwoqhcprqeuhain-auth-token.1"),
    ).toMatchObject({ value: "", maxAge: 0 });
  });
  it("keeps session-bearing responses private even if configuration is unavailable or mismatched", async () => {
    for (const url of [undefined, "https://other.supabase.co"]) {
      vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", url);
      const response = await proxy(
        new NextRequest("https://ghumnenp.vercel.app/packages", {
          headers: { cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT" },
        }),
      );
      expect(response.headers.get("cache-control")).toContain("no-store");
    }
    expect(sdk.update).not.toHaveBeenCalled();
  });
  it("scrubs legacy query URLs to a constant clean local path without reflection", async () => {
    const r = await proxy(
      new NextRequest(
        "https://evil.example/auth/confirm?token_hash=INERT_PRIVATE&next=//evil.example",
      ),
    );
    expect(r.status).toBe(303);
    expect(r.headers.get("location")).toBe(
      "https://ghumnenp.vercel.app/auth/confirm",
    );
    expect(JSON.stringify([...r.headers])).not.toContain("INERT_PRIVATE");
    expect(sdk.update).not.toHaveBeenCalled();
  });
  it("does not let SDK errors with secret details escape into framework logs", async () => {
    sdk.update.mockRejectedValue(new Error("INERT_TOKEN_CANARY"));
    const r = await proxy(
      new NextRequest("http://localhost:3000/", {
        headers: { cookie: "sb-enyfguwoqhcprqeuhain-auth-token=INERT" },
      }),
    );
    expect(r.status).toBe(200);
    expect(r.headers.get("cache-control")).toContain("no-store");
    expect(await r.text()).not.toContain("CANARY");
  });
});
