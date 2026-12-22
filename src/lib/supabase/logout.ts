import "server-only";
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  AUTH_HEADERS,
  GHUMNE_SUPABASE_ORIGIN,
  isGhumneSessionCookie,
} from "@/features/auth/confirmation-policy";
import { SIGNOUT_FENCE } from "@/features/auth/account-policy";
import { getSupabaseEnv } from "@/lib/env/public";
import { accountOperationsEnabled } from "./account-configuration";
import type { Database } from "./database.types";

export async function logoutResponse(request: NextRequest) {
  let confirmed = false,
    sent = false;
  try {
    if (accountOperationsEnabled() && !request.cookies.has(SIGNOUT_FENCE)) {
      const env = getSupabaseEnv();
      if (env.NEXT_PUBLIC_SUPABASE_URL !== GHUMNE_SUPABASE_ORIGIN)
        throw new Error();
      const transport: typeof fetch = async (input, init) => {
        try {
          const url = new URL(
            input instanceof Request ? input.url : String(input),
          );
          if (
            sent ||
            url.origin !== GHUMNE_SUPABASE_ORIGIN ||
            url.username ||
            url.password ||
            url.hash ||
            url.pathname + url.search !== "/auth/v1/logout?scope=local" ||
            init?.method !== "POST"
          )
            throw new Error();
          sent = true;
          const response = await fetch(input, {
            ...init,
            redirect: "error",
            cache: "no-store",
            signal: AbortSignal.any([
              request.signal,
              AbortSignal.timeout(10_000),
            ]),
          });
          confirmed = response.status === 204;
          // Logout's response is empty; never parse/forward a provider body.
          await response.body?.cancel();
          return response.ok
            ? new Response(null, { status: 204 })
            : Response.json(
                { code: "logout_unavailable", msg: "Sign out unavailable" },
                { status: response.status },
              );
        } catch {
          return Response.json(
            { code: "logout_unavailable", msg: "Sign out unavailable" },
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
              request.cookies
                .getAll()
                .filter((c) => isGhumneSessionCookie(c.name)),
            setAll() {
              /* Explicit bounded cleanup below, also on SDK failures. */
            },
          },
        },
      );
      await client.auth.signOut({ scope: "local" });
    }
  } catch {
    /* Provider unavailable or expired/malformed session: clear locally. */
  }
  const response = NextResponse.json(
    { state: confirmed ? "signed_out" : "local_signed_out", next: "/login" },
    { headers: AUTH_HEADERS },
  );
  const options = {
    domain: undefined,
    path: "/",
    sameSite: "lax" as const,
    secure: request.nextUrl.protocol === "https:",
  };
  const names = new Set([
    "sb-enyfguwoqhcprqeuhain-auth-token",
    ...request.cookies
      .getAll()
      .filter((c) => isGhumneSessionCookie(c.name))
      .map((c) => c.name),
  ]);
  for (const name of names)
    response.cookies.set(name, "", {
      ...options,
      maxAge: 0,
      expires: new Date(0),
    });
  // An old refresh response may arrive later. It cannot remove this HttpOnly
  // marker; account access remains blocked until an explicit successful login.
  response.cookies.set(SIGNOUT_FENCE, "1", {
    ...options,
    httpOnly: true,
    maxAge: 34_560_000,
  });
  return response;
}
