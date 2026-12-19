import { NextRequest } from "next/server";
import { ACCOUNT_PATH } from "@/features/auth/account-policy";
import { accountOutcome, accountResponse } from "@/lib/supabase/account";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(request: NextRequest) {
  if (
    request.nextUrl.pathname !== ACCOUNT_PATH ||
    request.nextUrl.search ||
    request.headers.get("sec-fetch-site") === "cross-site"
  )
    return accountOutcome("invalid", 400);
  return accountResponse(request);
}
