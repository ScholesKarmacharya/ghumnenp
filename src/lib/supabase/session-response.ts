import "server-only";
import type { Session, User } from "@supabase/supabase-js";
import { GHUMNE_SUPABASE_ORIGIN } from "@/features/auth/confirmation-policy";

// Consistency/expiry checks on the trusted TLS Auth response, not a replacement
// JWT signature verifier or an application role/permission decision.
export function isCurrentConfirmedSession(
  user: User | null,
  session: Session | null,
  now = Math.floor(Date.now() / 1000),
) {
  if (
    typeof user?.email_confirmed_at !== "string" ||
    !user.email_confirmed_at ||
    typeof user.id !== "string" ||
    typeof session?.access_token !== "string" ||
    !session.access_token ||
    typeof session.refresh_token !== "string" ||
    !session.refresh_token ||
    session.user?.id !== user.id ||
    !Number.isSafeInteger(session.expires_at) ||
    !session.expires_at ||
    session.expires_at <= now
  )
    return false;
  try {
    const segments = session.access_token.split(".");
    if (
      segments.length !== 3 ||
      segments.some((s) => !s || !/^[A-Za-z0-9_-]+$/.test(s)) ||
      session.access_token.length > 32768
    )
      return false;
    const claims = JSON.parse(
      Buffer.from(segments[1]!, "base64url").toString("utf8"),
    );
    return (
      !!claims &&
      typeof claims === "object" &&
      claims.sub === user.id &&
      claims.iss === GHUMNE_SUPABASE_ORIGIN + "/auth/v1" &&
      (claims.aud === "authenticated" ||
        (Array.isArray(claims.aud) && claims.aud.includes("authenticated"))) &&
      Number.isSafeInteger(claims.exp) &&
      claims.exp > now &&
      (claims.nbf === undefined ||
        (Number.isSafeInteger(claims.nbf) && claims.nbf <= now))
    );
  } catch {
    return false;
  }
}
