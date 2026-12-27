import { NextRequest } from "next/server";
import { LOGOUT_PATH } from "@/features/auth/account-policy";
import {
  guardRecoveryRequest,
  readRecoveryBody,
  recoveryGet,
  recoveryOutcome,
} from "@/lib/supabase/recovery-http";
import { logoutResponse } from "@/lib/supabase/logout";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: NextRequest) {
  const guard = guardRecoveryRequest(request, LOGOUT_PATH);
  if (guard) return guard;
  try {
    const body = await readRecoveryBody(request);
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length
    )
      return recoveryOutcome("invalid", 400);
  } catch {
    return recoveryOutcome("invalid", 400);
  }
  return logoutResponse(request);
}
export async function GET() {
  return recoveryGet();
}
