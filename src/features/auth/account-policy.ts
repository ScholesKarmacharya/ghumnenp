import { z } from "zod";
export const ACCOUNT_PATH = "/auth/account";
export const PROFILE_PATH = "/auth/account/profile";
export const LOGOUT_PATH = "/auth/logout";
export const SIGNOUT_FENCE = "ghumne-account-signed-out";
export const accountSchema = z
  .object({
    email: z.email().max(254),
    emailConfirmed: z.literal(true),
    displayName: z.string().refine((v) => Array.from(v).length <= 100),
    updatedAt: z.string().min(1).max(64),
    revision: z.string().regex(/^[a-f0-9]{64}$/),
  })
  .strict();
export type Account = z.infer<typeof accountSchema>;
export type AccountState =
  | "anonymous"
  | "invalid_session"
  | "unconfirmed"
  | "missing"
  | "unavailable"
  | "invalid"
  | "conflict";
export function displayNameError(value: unknown) {
  return typeof value !== "string" ||
    Array.from(value).length > 100 ||
    /[\u0000-\u001f\u007f]/.test(value)
    ? "Use up to 100 characters without control characters."
    : undefined;
}
export function parseProfileEdit(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const p = value as Record<string, unknown>;
  if (
    Object.keys(p).length !== 3 ||
    Object.keys(p).some(
      (k) => !["displayName", "expectedUpdatedAt", "revision"].includes(k),
    ) ||
    displayNameError(p.displayName) ||
    typeof p.expectedUpdatedAt !== "string" ||
    p.expectedUpdatedAt.length > 64 ||
    !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,6})?(?:Z|[+-]\d\d:\d\d)$/.test(
      p.expectedUpdatedAt,
    ) ||
    !Number.isFinite(Date.parse(p.expectedUpdatedAt)) ||
    typeof p.revision !== "string" ||
    !/^[a-f0-9]{64}$/.test(p.revision)
  )
    return null;
  return {
    displayName: p.displayName as string,
    expectedUpdatedAt: p.expectedUpdatedAt,
    revision: p.revision,
  };
}
