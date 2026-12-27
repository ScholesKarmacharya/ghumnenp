import { z } from "zod";
import { signupFieldErrors, type PasswordPolicy } from "./signup-policy";

export const FORGOT_PATH = "/auth/recovery/request";
export const RESET_PATH = "/auth/recovery/reset";
export type RecoveryState =
  "check_email" | "updated" | "invalid" | "expired" | "unavailable";
export type RecoveryToken = { token_hash: string; type: "recovery" };
export function recoveryEmailError(value: unknown) {
  return typeof value === "string" &&
    z.email().max(254).safeParse(value.trim()).success
    ? undefined
    : "Enter a valid email address.";
}
export function parseRecoveryEmail(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  return Object.keys(input).length === 1 && !recoveryEmailError(input.email)
    ? { email: (input.email as string).trim() }
    : null;
}
export function parseRecoveryToken(value: unknown): RecoveryToken | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  if (
    Object.keys(input).some((key) => !["token_hash", "type"].includes(key)) ||
    input.type !== "recovery" ||
    typeof input.token_hash !== "string" ||
    !/^[A-Za-z0-9_-]{32,256}$/.test(input.token_hash)
  )
    return null;
  return { token_hash: input.token_hash, type: "recovery" };
}
export function parseRecoveryFragment(fragment: string) {
  if (!fragment.startsWith("#") || fragment.length > 1024) return null;
  const params = new URLSearchParams(fragment.slice(1));
  const keys = [...params.keys()];
  return new Set(keys).size === keys.length
    ? parseRecoveryToken(Object.fromEntries(params))
    : null;
}
export function resetFieldErrors(
  password: unknown,
  confirmation: unknown,
  policy: PasswordPolicy,
) {
  // Reuse the existing password rules without inventing an email or changing
  // signup validation. Recovery deliberately has no email/account selector.
  const { password: error, confirmPassword } = signupFieldErrors(
    undefined,
    password,
    confirmation,
    policy,
  );
  return {
    ...(error ? { password: error } : {}),
    ...(confirmPassword ? { confirmPassword } : {}),
  };
}
export function parseResetPayload(value: unknown, policy: PasswordPolicy) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  if (
    Object.keys(input).some(
      (key) =>
        !["token_hash", "type", "password", "confirmPassword"].includes(key),
    )
  )
    return null;
  const token = parseRecoveryToken({
    token_hash: input.token_hash,
    type: input.type,
  });
  if (
    !token ||
    Object.keys(resetFieldErrors(input.password, input.confirmPassword, policy))
      .length
  )
    return null;
  return { ...token, password: input.password as string };
}
