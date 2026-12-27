import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_HEADERS,
  isConfirmationOrigin,
} from "@/features/auth/confirmation-policy";
import {
  SIGNUP_PATH,
  parseSignupPayload,
  type SignupState,
} from "@/features/auth/signup-policy";
import { getSignupConfiguration } from "@/lib/supabase/signup-configuration";
import { createSignupClient } from "@/lib/supabase/signup";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const outcome = (state: SignupState, status: number) =>
  NextResponse.json({ state }, { status, headers: AUTH_HEADERS });

async function readPayload(request: NextRequest) {
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > 16384))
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
      if (bytes > 16384) {
        await reader.cancel();
        throw new Error("Invalid request");
      }
      text += decoder.decode(part.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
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
    request.nextUrl.pathname !== SIGNUP_PATH ||
    request.nextUrl.search ||
    request.headers.get("content-type")?.split(";")[0]?.trim() !==
      "application/json"
  )
    return outcome("invalid", 400);
  const configuration = getSignupConfiguration();
  if (configuration?.status !== "reviewed") return outcome("unavailable", 503);
  let payload;
  try {
    payload = parseSignupPayload(
      await readPayload(request),
      configuration.passwordPolicy,
    );
  } catch {
    return outcome("invalid", 400);
  }
  if (!payload) return outcome("invalid", 400);
  try {
    const client = createSignupClient();
    const { data, error } = await client.auth.signUp({
      ...payload,
      options: { emailRedirectTo: configuration.confirmationRedirect },
    });
    if (error || !data.user || data.session) return outcome("unavailable", 503);
    return outcome("check_email", 200);
  } catch {
    return outcome("unavailable", 503);
  }
}
export async function GET() {
  return NextResponse.json(
    { state: "invalid" },
    { status: 405, headers: { ...AUTH_HEADERS, Allow: "POST" } },
  );
}
