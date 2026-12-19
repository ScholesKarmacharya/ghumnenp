import { NextRequest } from "next/server";
import {
  FORGOT_PATH,
  parseRecoveryEmail,
} from "@/features/auth/recovery-policy";
import { getRecoveryConfiguration } from "@/lib/supabase/recovery-configuration";
import {
  guardRecoveryRequest,
  readRecoveryBody,
  recoveryGet,
  recoveryOutcome,
} from "@/lib/supabase/recovery-http";
import { requestRecovery } from "@/lib/supabase/recovery";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: NextRequest) {
  const guard = guardRecoveryRequest(request, FORGOT_PATH);
  if (guard) return guard;
  if (getRecoveryConfiguration()?.status !== "reviewed")
    return recoveryOutcome("unavailable", 503);
  let payload;
  try {
    payload = parseRecoveryEmail(await readRecoveryBody(request));
  } catch {
    return recoveryOutcome("invalid", 400);
  }
  if (!payload) return recoveryOutcome("invalid", 400);
  const state = await requestRecovery(payload.email);
  return recoveryOutcome(state, state === "check_email" ? 200 : 503);
}
export async function GET() {
  return recoveryGet();
}
