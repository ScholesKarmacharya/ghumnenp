import "server-only";
import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";
import {
  AUTH_HEADERS,
  GHUMNE_SUPABASE_ORIGIN,
  isGhumneSessionCookie,
} from "@/features/auth/confirmation-policy";
import { getSupabaseEnv } from "@/lib/env/public";
import type { Database } from "./database.types";
import { createPasswordFetch } from "./password-fetch";
import { SIGNOUT_FENCE } from "@/features/auth/account-policy";

// Keep the existing login contract while sharing only trusted-response checks.
export { isCurrentConfirmedSession as isCurrentPasswordSession } from "./session-response";

export function createPasswordClient(request: NextRequest) {
  const env = getSupabaseEnv();
  if (env.NEXT_PUBLIC_SUPABASE_URL !== GHUMNE_SUPABASE_ORIGIN)
    throw new Error("Sign-in unavailable");
  const pending = new Map<
    string,
    Parameters<NonNullable<CookieMethodsServer["setAll"]>>[0][number]
  >();
  const client = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: { debug: false },
      global: { fetch: createPasswordFetch() },
      cookies: {
        // A failed sign-in preserves the previous browser session. Keep only old
        // cookie names to delete stale chunks after a confirmed successful sign-in.
        getAll: () =>
          request.cookies
            .getAll()
            .filter((c) => isGhumneSessionCookie(c.name))
            .map((c) => ({ name: c.name, value: "" })),
        setAll(items) {
          for (const item of items) pending.set(item.name, item);
        },
      },
    },
  );
  return {
    client,
    applySession(response: NextResponse) {
      if (
        ![...pending.values()].some(
          (c) =>
            isGhumneSessionCookie(c.name) && c.value && c.options.maxAge !== 0,
        )
      )
        throw new Error("Sign-in unavailable");
      for (const { name, value, options } of pending.values()) {
        if (!isGhumneSessionCookie(name))
          throw new Error("Sign-in unavailable");
        response.cookies.set(name, value, {
          ...options,
          domain: undefined,
          path: "/",
          sameSite: "lax",
          secure: request.nextUrl.protocol === "https:",
        });
      }
      for (const [name, value] of Object.entries(AUTH_HEADERS))
        response.headers.set(name, value);
      if (request.cookies.has(SIGNOUT_FENCE))
        response.cookies.set(SIGNOUT_FENCE, "", {
          path: "/",
          sameSite: "lax",
          secure: request.nextUrl.protocol === "https:",
          httpOnly: true,
          maxAge: 0,
        });
      return response;
    },
  };
}
