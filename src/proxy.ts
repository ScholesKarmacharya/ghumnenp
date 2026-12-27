import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_HEADERS,
  CONFIRM_PATH,
  GHUMNE_ORIGIN,
  LOCAL_AUTH_ORIGIN,
  isGhumneSessionCookie,
  GHUMNE_SUPABASE_ORIGIN,
} from "@/features/auth/confirmation-policy";
import { getSupabaseEnv } from "@/lib/env/public";
import { updateSupabaseSession } from "@/lib/supabase/proxy";
import { safeLoginNext } from "@/features/auth/login-policy";
import { SIGNOUT_FENCE } from "@/features/auth/account-policy";

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/account" && request.nextUrl.search)
    return NextResponse.redirect(
      new URL(
        "/account",
        process.env.NODE_ENV !== "production" &&
          request.nextUrl.origin === LOCAL_AUTH_ORIGIN
          ? LOCAL_AUTH_ORIGIN
          : GHUMNE_ORIGIN,
      ),
      { status: 303, headers: AUTH_HEADERS },
    );
  const recoveryPage = ["/forgot-password", "/reset-password"].includes(
    request.nextUrl.pathname,
  );
  if (recoveryPage && request.nextUrl.search)
    return NextResponse.redirect(
      new URL(
        request.nextUrl.pathname,
        process.env.NODE_ENV !== "production" &&
          request.nextUrl.origin === LOCAL_AUTH_ORIGIN
          ? LOCAL_AUTH_ORIGIN
          : GHUMNE_ORIGIN,
      ),
      { status: 303, headers: AUTH_HEADERS },
    );
  if (request.nextUrl.pathname === "/signup" && request.nextUrl.search)
    return NextResponse.redirect(
      new URL(
        "/signup",
        process.env.NODE_ENV !== "production" &&
          request.nextUrl.origin === LOCAL_AUTH_ORIGIN
          ? LOCAL_AUTH_ORIGIN
          : GHUMNE_ORIGIN,
      ),
      { status: 303, headers: AUTH_HEADERS },
    );
  if (request.nextUrl.pathname === "/login" && request.nextUrl.search) {
    const params = request.nextUrl.searchParams;
    if (
      [...params.keys()].some((key) => key !== "next") ||
      params.getAll("next").length !== 1 ||
      !safeLoginNext(params.get("next"))
    )
      return NextResponse.redirect(
        new URL(
          "/login",
          process.env.NODE_ENV !== "production" &&
            request.nextUrl.origin === LOCAL_AUTH_ORIGIN
            ? LOCAL_AUTH_ORIGIN
            : GHUMNE_ORIGIN,
        ),
        { status: 303, headers: AUTH_HEADERS },
      );
  }
  // Confirmation is explicit POST-only. Never refresh a prior session on link previews.
  if (
    request.nextUrl.pathname === "/account" ||
    request.nextUrl.pathname === "/login" ||
    request.nextUrl.pathname === "/signup" ||
    recoveryPage ||
    request.nextUrl.pathname === "/auth" ||
    request.nextUrl.pathname.startsWith("/auth/")
  ) {
    if (request.nextUrl.pathname === CONFIRM_PATH && request.nextUrl.search)
      return NextResponse.redirect(
        new URL(
          CONFIRM_PATH,
          process.env.NODE_ENV !== "production" &&
            request.nextUrl.origin === LOCAL_AUTH_ORIGIN
            ? LOCAL_AUTH_ORIGIN
            : GHUMNE_ORIGIN,
        ),
        { status: 303, headers: AUTH_HEADERS },
      );
    return NextResponse.next({ headers: AUTH_HEADERS });
  }
  // Public/anonymous visitors must not cause an Auth call, refresh or configuration error.
  if (request.cookies.has(SIGNOUT_FENCE))
    return NextResponse.next({ headers: AUTH_HEADERS });
  const hasSession = request.cookies
    .getAll()
    .some((c) => isGhumneSessionCookie(c.name));
  if (!hasSession) return NextResponse.next();
  let env;
  try {
    env = getSupabaseEnv();
  } catch {
    return NextResponse.next({ headers: AUTH_HEADERS });
  }
  if (env.NEXT_PUBLIC_SUPABASE_URL !== GHUMNE_SUPABASE_ORIGIN)
    return NextResponse.next({ headers: AUTH_HEADERS });
  try {
    const response = await updateSupabaseSession(request);
    // A refresh must preserve the confirmation cookie's transport boundaries.
    for (const cookie of response.cookies.getAll()) {
      if (isGhumneSessionCookie(cookie.name))
        response.cookies.set({
          ...cookie,
          domain: undefined,
          path: "/",
          sameSite: "lax",
          secure: request.nextUrl.protocol === "https:",
        });
    }
    for (const [name, value] of Object.entries(AUTH_HEADERS))
      response.headers.set(name, value);
    return response;
  } catch {
    return NextResponse.next({ headers: AUTH_HEADERS });
  } // Never log session errors or infer authorization.
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|gif|ico|woff2)$).*)",
  ],
};
