import { NextRequest, NextResponse } from "next/server";

import {
  AUTH_HEADERS,
  VERIFY_PATH,
  isConfirmationOrigin,
  parseConfirmationPayload,
  type ConfirmationState,
} from "@/features/auth/confirmation-policy";
import { createConfirmationClient } from "@/lib/supabase/confirmation";
import { isCurrentConfirmedSession } from "@/lib/supabase/session-response";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function outcome(state: ConfirmationState, status: number) {
  return NextResponse.json({ state }, { status, headers: AUTH_HEADERS });
}

async function boundedJson(request: NextRequest): Promise<unknown> {
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > 2048))
    throw new Error("Invalid body");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Missing body");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0,
    content = "";
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      bytes += part.value.length;
      if (bytes > 2048) {
        await reader.cancel();
        throw new Error("Invalid body");
      }
      content += decoder.decode(part.value, { stream: true });
    }
    return JSON.parse(content + decoder.decode());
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
    request.nextUrl.pathname !== VERIFY_PATH ||
    request.nextUrl.search ||
    request.headers.get("content-type")?.split(";")[0]?.trim() !==
      "application/json"
  )
    return outcome("invalid", 400);
  let payload;
  try {
    payload = parseConfirmationPayload(await boundedJson(request));
  } catch {
    return outcome("invalid", 400);
  }
  if (!payload) return outcome("invalid", 400);
  try {
    const { client, applySession } = createConfirmationClient(request);
    const { data, error } = await client.auth.verifyOtp({
      token_hash: payload.token_hash,
      type: "email",
    });
    if (error) {
      if (error.code === "otp_expired") return outcome("expired", 410);
      if (
        [
          "access_denied",
          "validation_failed",
          "otp_disabled",
          "invalid_credentials",
        ].includes(error.code ?? "")
      )
        return outcome("invalid", 400);
      return outcome("unavailable", 503);
    }
    if (
      !isCurrentConfirmedSession(data.user, data.session) ||
      !z.uuid().safeParse(data.user?.id).success ||
      !Number.isFinite(Date.parse(data.user?.email_confirmed_at ?? "")) ||
      data.session?.token_type !== "bearer"
    )
      return outcome("unavailable", 503);
    return applySession(
      NextResponse.json(
        { state: "confirmed", next: payload.next },
        { headers: AUTH_HEADERS },
      ),
    );
  } catch {
    // No error message/stack, URL, token, email, JWT or SDK response is logged/echoed.
    return outcome("unavailable", 503);
  }
}

export async function GET() {
  return NextResponse.json(
    { state: "invalid" },
    { status: 405, headers: { ...AUTH_HEADERS, Allow: "POST" } },
  );
}
