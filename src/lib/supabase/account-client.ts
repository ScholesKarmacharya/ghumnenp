import "server-only";
import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import {
  GHUMNE_SUPABASE_ORIGIN,
  isGhumneSessionCookie,
} from "@/features/auth/confirmation-policy";
import { getSupabaseEnv } from "@/lib/env/public";
import { createAuthFetch } from "./auth-fetch";
import { boundedRecoveryJson } from "./recovery-http";
import type { Database } from "./database.types";

// This capability is unlocked only after getUser() succeeds in the DAL below.
// No changes are made to the confirmation/password/signup/recovery transports.
export function createAccountClient(request: NextRequest) {
  const env = getSupabaseEnv();
  if (env.NEXT_PUBLIC_SUPABASE_URL !== GHUMNE_SUPABASE_ORIGIN)
    throw new Error("Account unavailable");
  const pending = new Map<
    string,
    Parameters<NonNullable<CookieMethodsServer["setAll"]>>[0][number]
  >();
  const authFetch = createAuthFetch(GHUMNE_SUPABASE_ORIGIN);
  let owner: string | null = null;
  const calls = new Set<string>();
  const deadline = AbortSignal.any([
    request.signal,
    AbortSignal.timeout(12_000),
  ]);
  const transport: typeof fetch = async (input, init) => {
    try {
      const url = new URL(input instanceof Request ? input.url : String(input));
      const method = (init?.method ?? "GET").toUpperCase();
      if (
        url.origin !== GHUMNE_SUPABASE_ORIGIN ||
        url.username ||
        url.password ||
        url.hash
      )
        throw new Error();
      if (
        [
          "GET /auth/v1/user",
          "GET /auth/v1/.well-known/jwks.json",
          "POST /auth/v1/token?grant_type=refresh_token",
        ].includes(method + " " + url.pathname + url.search)
      ) {
        const key = method + url.pathname;
        if (calls.has(key)) throw new Error();
        calls.add(key);
        const response = await authFetch(input, { ...init, signal: deadline });
        // SDK refresh retries must not repeat an uncertain operation. Preserve
        // invalid-session responses; flatten transient failures to a terminal
        // operation-specific error that the DAL classifies as unavailable.
        return response.status >= 500 || response.status === 429
          ? Response.json(
              {
                code: "account_unavailable",
                error_code: "account_unavailable",
                msg: "Account unavailable",
              },
              { status: 400 },
            )
          : response;
      }
      if (
        !owner ||
        url.pathname !== "/rest/v1/profiles" ||
        !["GET", "PATCH"].includes(method) ||
        calls.has(method)
      )
        throw new Error();
      const params = url.searchParams;
      const keys = [...params.keys()];
      if (
        new Set(keys).size !== keys.length ||
        keys.some((k) => !["select", "id", "updated_at"].includes(k)) ||
        params.get("id") !== "eq." + owner ||
        params.get("select") !== "id,display_name,updated_at" ||
        (method === "GET" && params.has("updated_at"))
      )
        throw new Error();
      if (method === "PATCH") {
        const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
        if (
          Object.keys(body).length !== 1 ||
          typeof body.display_name !== "string" ||
          !params.get("updated_at")?.startsWith("eq.")
        )
          throw new Error();
      }
      calls.add(method);
      const response = await fetch(input, {
        ...init,
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.any([deadline, AbortSignal.timeout(10_000)]),
      });
      const body = await boundedRecoveryJson(response.body, 262144);
      return response.ok
        ? Response.json(body, { status: response.status })
        : Response.json(
            { code: "account_unavailable", message: "Account unavailable" },
            { status: 400 },
          );
    } catch {
      return Response.json(
        {
          code: "account_unavailable",
          error_code: "account_unavailable",
          msg: "Account unavailable",
          message: "Account unavailable",
        },
        { status: 400 },
      );
    }
  };
  const client = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: { debug: false },
      global: { fetch: transport },
      cookies: {
        getAll: () =>
          request.cookies.getAll().filter((c) => isGhumneSessionCookie(c.name)),
        setAll(items) {
          for (const c of items) pending.set(c.name, c);
        },
      },
    },
  );
  return {
    client,
    allowOwnProfile(id: string) {
      owner = id;
    },
    applyCookies(response: NextResponse) {
      for (const { name, value, options } of pending.values()) {
        if (!isGhumneSessionCookie(name))
          throw new Error("Account unavailable");
        response.cookies.set(name, value, {
          ...options,
          domain: undefined,
          path: "/",
          sameSite: "lax",
          secure: request.nextUrl.protocol === "https:",
        });
      }
      return response;
    },
  };
}
