import "server-only";

import { createServerClient, type CookieMethodsServer } from "@supabase/ssr";
import type { NextRequest, NextResponse } from "next/server";

import {
  GHUMNE_SUPABASE_ORIGIN,
  AUTH_HEADERS,
  isGhumneSessionCookie,
} from "@/features/auth/confirmation-policy";
import { getSupabaseEnv } from "@/lib/env/public";
import type { Database } from "./database.types";
import { createAuthFetch } from "./auth-fetch";
import { SIGNOUT_FENCE } from "@/features/auth/account-policy";

export function createConfirmationClient(request: NextRequest) {
  const env = getSupabaseEnv();
  if (env.NEXT_PUBLIC_SUPABASE_URL !== GHUMNE_SUPABASE_ORIGIN)
    throw new Error("Auth target unavailable");
  const pending = new Map<
    string,
    Parameters<NonNullable<CookieMethodsServer["setAll"]>>[0][number]
  >();
  const client = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
    {
      // verifyOtp is a single explicit POST; never retry uncertain verification.
      global: { fetch: createAuthFetch(env.NEXT_PUBLIC_SUPABASE_URL) },
      auth: { debug: false },
      cookies: {
        // Keep names for stale-chunk deletion, but never initialize/refresh a prior
        // user's session while confirming a different bearer link.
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
    // Staged SDK cookies are deliberately discarded on any failed verification.
    applySession(response: NextResponse) {
      if (![...pending.values()].some((c) => c.value && c.options.maxAge !== 0))
        throw new Error("Session cookies unavailable");
      const secure =
        request.headers.get("origin")?.startsWith("https://") === true;
      for (const { name, value, options } of pending.values()) {
        response.cookies.set(name, value, {
          ...options,
          domain: undefined,
          path: "/",
          sameSite: "lax",
          secure,
        });
      }
      for (const [name, value] of Object.entries(AUTH_HEADERS))
        response.headers.set(name, value);
      if (request.cookies.has(SIGNOUT_FENCE))
        response.cookies.set(SIGNOUT_FENCE, "", {
          path: "/",
          sameSite: "lax",
          secure,
          httpOnly: true,
          maxAge: 0,
        });
      return response;
    },
  };
}
