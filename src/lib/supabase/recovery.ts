import "server-only";
import {
  GHUMNE_ORIGIN,
  GHUMNE_SUPABASE_ORIGIN,
} from "@/features/auth/confirmation-policy";
import { getSupabaseEnv } from "@/lib/env/public";
import { boundedRecoveryJson } from "./recovery-http";
import type {
  RecoveryToken,
  RecoveryState,
} from "@/features/auth/recovery-policy";

type ObjectBody = Record<string, unknown>;
const object = (value: unknown): ObjectBody | null =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as ObjectBody)
    : null;

// Narrow native Supabase Auth REST operations avoid SDK cookie initialization,
// implicit browser sessions, PKCE storage and background refresh/retry entirely.
// No caller-supplied URL, Authorization header or user identifier is accepted.
function operation() {
  const env = getSupabaseEnv();
  if (env.NEXT_PUBLIC_SUPABASE_URL !== GHUMNE_SUPABASE_ORIGIN)
    throw new Error("Recovery unavailable");
  const sent = new Set<string>();
  return async (
    kind: "request" | "verify" | "update",
    body: ObjectBody,
    bearer?: string,
  ) => {
    if (
      sent.has(kind) ||
      (kind === "request" && sent.size) ||
      (kind === "update" && !sent.has("verify"))
    )
      throw new Error("Recovery unavailable");
    sent.add(kind);
    const path =
      kind === "request"
        ? `/recover?redirect_to=${encodeURIComponent(GHUMNE_ORIGIN + "/reset-password")}`
        : kind === "verify"
          ? "/verify"
          : "/user";
    const response = await fetch(GHUMNE_SUPABASE_ORIGIN + "/auth/v1" + path, {
      method: kind === "update" ? "PUT" : "POST",
      cache: "no-store",
      redirect: "error",
      credentials: "omit",
      headers: {
        "Content-Type": "application/json",
        apikey: env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${bearer ?? env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    const value = object(await boundedRecoveryJson(response.body, 262144));
    if (!value) throw new Error("Recovery unavailable");
    return { status: response.status, ok: response.ok, value };
  };
}

export async function requestRecovery(email: string): Promise<RecoveryState> {
  try {
    const response = await operation()("request", { email });
    // Business rejections must not distinguish account existence. The notice
    // remains conditional, never a delivery/account-success acknowledgement.
    return response.ok ||
      [400, 422].includes(response.status) ||
      ["user_not_found", "email_not_found"].includes(
        String(response.value.code),
      )
      ? "check_email"
      : "unavailable";
  } catch {
    return "unavailable";
  }
}

// Consistency/expiry checks on a pinned TLS verify(recovery) response, NOT a
// general JWT verifier and NOT authorization derived from a decoded client JWT.
function recoverySession(value: ObjectBody) {
  const user = object(value.user);
  const token = value.access_token;
  const now = Math.floor(Date.now() / 1000);
  if (
    !user ||
    typeof user.id !== "string" ||
    !/^[a-f0-9-]{36}$/i.test(user.id) ||
    typeof token !== "string" ||
    token.length > 32768 ||
    value.token_type !== "bearer"
  )
    return null;
  try {
    const segments = token.split(".");
    if (
      segments.length !== 3 ||
      segments.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))
    )
      return null;
    const claims = object(
      JSON.parse(Buffer.from(segments[1]!, "base64url").toString("utf8")),
    );
    if (
      !claims ||
      claims.sub !== user.id ||
      claims.iss !== GHUMNE_SUPABASE_ORIGIN + "/auth/v1" ||
      !(
        claims.aud === "authenticated" ||
        (Array.isArray(claims.aud) && claims.aud.includes("authenticated"))
      ) ||
      !Number.isSafeInteger(claims.exp) ||
      Number(claims.exp) <= now ||
      (claims.nbf !== undefined &&
        (!Number.isSafeInteger(claims.nbf) || Number(claims.nbf) > now))
    )
      return null;
    return { token, userId: user.id };
  } catch {
    return null;
  }
}

export async function resetRecoveryPassword(
  token: RecoveryToken,
  password: string,
): Promise<RecoveryState> {
  try {
    const send = operation();
    const verified = await send("verify", {
      token_hash: token.token_hash,
      type: "recovery",
    });
    if (!verified.ok) {
      if (verified.value.code === "otp_expired") return "expired";
      return [400, 401, 403, 404, 422].includes(verified.status)
        ? "invalid"
        : "unavailable";
    }
    const session = recoverySession(verified.value);
    if (!session) return "unavailable";
    const updated = await send("update", { password }, session.token);
    // Verification may have consumed the OTP, and update may have completed
    // without acknowledgement. Never retry either operation automatically.
    return updated.ok && updated.value.id === session.userId
      ? "updated"
      : "unavailable";
  } catch {
    return "unavailable";
  }
}
