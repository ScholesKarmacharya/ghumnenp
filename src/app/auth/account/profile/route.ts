import { NextRequest } from "next/server";
import { PROFILE_PATH, parseProfileEdit } from "@/features/auth/account-policy";
import { accountOutcome, accountResponse } from "@/lib/supabase/account";
import {
  guardRecoveryRequest,
  readRecoveryBody,
  recoveryGet,
} from "@/lib/supabase/recovery-http";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request: NextRequest) {
  const guard = guardRecoveryRequest(request, PROFILE_PATH);
  if (guard) return guard;
  let edit;
  try {
    edit = parseProfileEdit(await readRecoveryBody(request));
  } catch {
    return accountOutcome("invalid", 400);
  }
  if (!edit) return accountOutcome("invalid", 400);
  return accountResponse(request, edit);
}
export async function GET() {
  return recoveryGet();
}
