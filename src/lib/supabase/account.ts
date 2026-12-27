import "server-only";
import { createHash } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  AUTH_HEADERS,
  isGhumneSessionCookie,
} from "@/features/auth/confirmation-policy";
import {
  SIGNOUT_FENCE,
  type Account,
  type AccountState,
  type parseProfileEdit,
} from "@/features/auth/account-policy";
import { createAccountClient } from "./account-client";
import { accountOperationsEnabled } from "./account-configuration";
const rowSchema = z
  .object({
    id: z.uuid(),
    display_name: z.string().refine((v) => Array.from(v).length <= 100),
    updated_at: z.string().min(1).max(64),
  })
  .strict();
export const accountOutcome = (state: AccountState, status: number) =>
  NextResponse.json({ state }, { status, headers: AUTH_HEADERS });
const revision = (id: string, time: string) =>
  createHash("sha256")
    .update(id + "\0" + time)
    .digest("hex");
const status = (state: AccountState) =>
  state === "unavailable"
    ? 503
    : state === "unconfirmed"
      ? 403
      : state === "missing"
        ? 404
        : state === "conflict"
          ? 409
          : 401;

async function authorize(request: NextRequest) {
  if (request.cookies.has(SIGNOUT_FENCE))
    return { state: "anonymous" as const };
  if (
    !request.cookies
      .getAll()
      .some((c) => isGhumneSessionCookie(c.name) && c.value)
  )
    return { state: "anonymous" as const };
  if (!accountOperationsEnabled()) return { state: "unavailable" as const };
  const connection = createAccountClient(request);
  const { data, error } = await connection.client.auth.getUser();
  if (error || !data.user)
    return {
      state:
        (error?.status && error.status >= 500) ||
        String(error?.code) === "account_unavailable"
          ? ("unavailable" as const)
          : ("invalid_session" as const),
    };
  const user = data.user;
  if (
    !z.uuid().safeParse(user.id).success ||
    !z.email().max(254).safeParse(user.email).success
  )
    return { state: "invalid_session" as const };
  if (user.is_anonymous || !user.email_confirmed_at)
    return { state: "unconfirmed" as const };
  if (
    typeof user.email_confirmed_at !== "string" ||
    !Number.isFinite(Date.parse(user.email_confirmed_at))
  )
    return { state: "unavailable" as const };
  connection.allowOwnProfile(user.id);
  return { state: "authorized" as const, connection, user };
}
export async function accountResponse(
  request: NextRequest,
  edit?: NonNullable<ReturnType<typeof parseProfileEdit>>,
) {
  try {
    const auth = await authorize(request);
    if (auth.state !== "authorized")
      return accountOutcome(auth.state, status(auth.state));
    const { connection, user } = auth;
    const result = await connection.client
      .from("profiles")
      .select("id,display_name,updated_at")
      .eq("id", user.id)
      .maybeSingle();
    if (result.error) return accountOutcome("unavailable", 503);
    if (!result.data)
      return connection.applyCookies(accountOutcome("missing", 404));
    let row = rowSchema.safeParse(result.data);
    if (!row.success || row.data.id !== user.id)
      return accountOutcome("unavailable", 503);
    if (edit) {
      if (request.signal.aborted) return accountOutcome("unavailable", 503);
      // Hash binds the optimistic version to the verified identity. It is a
      // consistency marker, NOT a credential or alternative authorization proof.
      if (
        edit.expectedUpdatedAt !== row.data.updated_at ||
        edit.revision !== revision(user.id, row.data.updated_at)
      )
        return connection.applyCookies(accountOutcome("conflict", 409));
      const updated = await connection.client
        .from("profiles")
        .update({ display_name: edit.displayName })
        .eq("id", user.id)
        .eq("updated_at", edit.expectedUpdatedAt)
        .select("id,display_name,updated_at")
        .maybeSingle();
      if (updated.error) return accountOutcome("unavailable", 503);
      if (!updated.data)
        return connection.applyCookies(accountOutcome("conflict", 409));
      row = rowSchema.safeParse(updated.data);
      if (!row.success || row.data.id !== user.id)
        return accountOutcome("unavailable", 503);
    }
    const profile = row.data;
    const account: Account = {
      email: user.email!,
      emailConfirmed: true,
      displayName: profile.display_name,
      updatedAt: profile.updated_at,
      revision: revision(user.id, profile.updated_at),
    };
    return connection.applyCookies(
      NextResponse.json({ state: "ready", account }, { headers: AUTH_HEADERS }),
    );
  } catch {
    return accountOutcome("unavailable", 503);
  }
}
