import "server-only";
import { NextRequest, NextResponse } from "next/server";
import {
  AUTH_HEADERS,
  isConfirmationOrigin,
} from "@/features/auth/confirmation-policy";
import type { RecoveryState } from "@/features/auth/recovery-policy";

export const recoveryOutcome = (state: RecoveryState, status: number) =>
  NextResponse.json({ state }, { status, headers: AUTH_HEADERS });
export function guardRecoveryRequest(request: NextRequest, path: string) {
  if (
    !isConfirmationOrigin(
      request.headers.get("origin"),
      process.env.NODE_ENV === "production",
    ) ||
    request.headers.get("origin") !== request.nextUrl.origin ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return recoveryOutcome("invalid", 403);
  if (
    request.nextUrl.pathname !== path ||
    request.nextUrl.search ||
    request.headers.get("content-type")?.split(";")[0]?.trim() !==
      "application/json"
  )
    return recoveryOutcome("invalid", 400);
  return null;
}
export async function readRecoveryBody(request: NextRequest): Promise<unknown> {
  const length = request.headers.get("content-length");
  if (length && (!/^\d+$/.test(length) || Number(length) > 16384))
    throw new Error("Invalid request");
  return boundedRecoveryJson(request.body, 16384);
}
export async function boundedRecoveryJson(
  body: ReadableStream<Uint8Array> | null,
  limit: number,
): Promise<unknown> {
  const reader = body?.getReader();
  if (!reader) throw new Error("Response unavailable");
  let size = 0,
    text = "";
  const decoder = new TextDecoder("utf-8", { fatal: true });
  try {
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.length;
      if (size > limit) {
        await reader.cancel();
        throw new Error("Response unavailable");
      }
      text += decoder.decode(part.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode());
  } finally {
    reader.releaseLock();
  }
}
export function recoveryGet() {
  return NextResponse.json(
    { state: "invalid" },
    { status: 405, headers: { ...AUTH_HEADERS, Allow: "POST" } },
  );
}
