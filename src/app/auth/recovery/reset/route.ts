import { NextRequest } from "next/server";
import { RESET_PATH, parseResetPayload } from "@/features/auth/recovery-policy";
import { getRecoveryConfiguration } from "@/lib/supabase/recovery-configuration";
import {
  guardRecoveryRequest,
  readRecoveryBody,
  recoveryGet,
  recoveryOutcome,
} from "@/lib/supabase/recovery-http";
import { resetRecoveryPassword } from "@/lib/supabase/recovery";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: NextRequest) {
  const guard = guardRecoveryRequest(request, RESET_PATH);
  if (guard) return guard;
  const config = getRecoveryConfiguration();
  if (config?.status !== "reviewed" || !config.passwordPolicy)
    return recoveryOutcome("unavailable", 503);
  let payload;
  try {
    payload = parseResetPayload(
      await readRecoveryBody(request),
      config.passwordPolicy,
    );
  } catch {
    return recoveryOutcome("invalid", 400);
  }
  if (!payload) return recoveryOutcome("invalid", 400);
  const state = await resetRecoveryPassword(payload, payload.password);
  return recoveryOutcome(
    state,
    state === "updated"
      ? 200
      : state === "expired"
        ? 410
        : state === "invalid"
          ? 400
          : 503,
  );
}
export async function GET() {
  return recoveryGet();
}
