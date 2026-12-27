import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_HEADERS,
  isConfirmationOrigin,
} from "@/features/auth/confirmation-policy";
import {
  LOGIN_PATH,
  parseLoginPayload,
  type LoginState,
} from "@/features/auth/login-policy";
import {
  createPasswordClient,
  isCurrentPasswordSession,
} from "@/lib/supabase/password";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const outcome = (state: LoginState, status: number) =>
  NextResponse.json({ state }, { status, headers: AUTH_HEADERS });

async function readPayload(request: NextRequest) {
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > 8192))
    throw new Error("Invalid request");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Invalid request");
  let bytes = 0,
    text = "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      bytes += part.value.length;
      if (bytes > 8192) {
        await reader.cancel();
        throw new Error("Invalid request");
      }
      text += decoder.decode(part.value, { stream: true });
    }
    return parseLoginPayload(JSON.parse(text + decoder.decode()));
  } finally {
    reader.releaseLock();
  }
}

export async function POST(request: NextRequest) {
  if (
    !isConfirmationOrigin(
      request.headers.get("origin"),
      process.env.NODE_ENV === "production",
    ) ||
    request.headers.get("origin") !== request.nextUrl.origin ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return outcome("invalid", 403);
  if (
    request.nextUrl.pathname !== LOGIN_PATH ||
    request.nextUrl.search ||
    request.headers.get("content-type")?.split(";")[0]?.trim() !==
      "application/json"
  )
    return outcome("invalid", 400);
  let payload;
  try {
    payload = await readPayload(request);
  } catch {
    return outcome("invalid", 400);
  }
  if (!payload) return outcome("invalid", 400);
  try {
    const { client, applySession } = createPasswordClient(request);
    const { data, error } = await client.auth.signInWithPassword({
      email: payload.email,
      password: payload.password,
    });
    if (error)
      return outcome(
        error.status === 400 || error.status === 401 || error.status === 403
          ? "credentials"
          : "unavailable",
        error.status === 400 || error.status === 401 || error.status === 403
          ? 401
          : 503,
      );
    if (!isCurrentPasswordSession(data.user, data.session))
      return outcome("unavailable", 503);
    return applySession(
      NextResponse.json(
        { state: "signed_in", next: payload.next },
        { headers: AUTH_HEADERS },
      ),
    );
  } catch {
    // No raw provider errors, request bodies, credentials or session values escape.
    return outcome("unavailable", 503);
  }
}
export async function GET() {
  return NextResponse.json(
    { state: "invalid" },
    { status: 405, headers: { ...AUTH_HEADERS, Allow: "POST" } },
  );
}
