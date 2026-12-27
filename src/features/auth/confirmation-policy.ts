// Public application identities, not credentials. No host/header-derived redirects.
export const GHUMNE_ORIGIN = "https://ghumnenp.vercel.app";
export const GHUMNE_SUPABASE_ORIGIN =
  "https://enyfguwoqhcprqeuhain.supabase.co";
export const LOCAL_AUTH_ORIGIN = "http://localhost:3000";
export const CONFIRM_PATH = "/auth/confirm";
export const VERIFY_PATH = "/auth/confirm/verify";
export function isGhumneSessionCookie(name: string) {
  return /^sb-enyfguwoqhcprqeuhain-auth-token(?:\.\d+)?$/.test(name);
}
export const AUTH_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  Pragma: "no-cache",
  Expires: "0",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Frame-Options": "DENY",
  "Content-Security-Policy":
    "frame-ancestors 'none'; form-action 'self'; base-uri 'none'",
} as const;

export type ConfirmationState =
  "confirmed" | "expired" | "invalid" | "unavailable";
export type ConfirmationPayload = {
  token_hash: string;
  type: "email";
  next: "/" | "/packages";
};

export function safeConfirmationNext(
  value: unknown,
): ConfirmationPayload["next"] | null {
  return value === undefined || value === null
    ? "/packages"
    : value === "/" || value === "/packages"
      ? value
      : null;
}

export function parseConfirmationPayload(
  value: unknown,
): ConfirmationPayload | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const p = value as Record<string, unknown>;
  if (Object.keys(p).some((k) => !["token_hash", "type", "next"].includes(k)))
    return null;
  const next = safeConfirmationNext(p.next);
  if (
    typeof p.token_hash !== "string" ||
    !/^[A-Za-z0-9_-]{32,256}$/.test(p.token_hash) ||
    p.type !== "email" ||
    !next
  )
    return null;
  return { token_hash: p.token_hash, type: "email", next };
}

export function parseConfirmationFragment(
  fragment: string,
): ConfirmationPayload | null {
  if (!fragment.startsWith("#") || fragment.length > 1024) return null;
  const params = new URLSearchParams(fragment.slice(1));
  const keys = [...params.keys()];
  if (new Set(keys).size !== keys.length) return null;
  return parseConfirmationPayload(Object.fromEntries(params));
}

export function isConfirmationOrigin(
  origin: string | null,
  production: boolean,
) {
  return (
    origin === GHUMNE_ORIGIN || (!production && origin === LOCAL_AUTH_ORIGIN)
  );
}
