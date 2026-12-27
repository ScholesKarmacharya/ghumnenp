import { z } from "zod";

export const LOGIN_PATH = "/auth/login";
export type LoginNext = "/" | "/packages";
export type LoginState =
  "signed_in" | "credentials" | "invalid" | "unavailable";
export type LoginPayload = { email: string; password: string; next: LoginNext };

export function safeLoginNext(value: unknown): LoginNext | null {
  return value === undefined || value === null
    ? "/"
    : value === "/" || value === "/packages"
      ? value
      : null;
}

// Request bounds only, not a new signup/password-strength policy. Never trim,
// lowercase, normalize or return a password in validation feedback.
const emailSchema = z.email().max(254);
export function loginFieldErrors(email: unknown, password: unknown) {
  const errors: { email?: string; password?: string } = {};
  if (typeof email !== "string" || !emailSchema.safeParse(email.trim()).success)
    errors.email = "Enter a valid email address.";
  if (
    typeof password !== "string" ||
    !password.length ||
    password.length > 1024
  )
    errors.password = "Enter your password (up to 1,024 characters).";
  return errors;
}

export function parseLoginPayload(value: unknown): LoginPayload | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const p = value as Record<string, unknown>;
  const next = safeLoginNext(p.next);
  if (
    Object.keys(p).some(
      (key) => !["email", "password", "next"].includes(key),
    ) ||
    !next ||
    Object.keys(loginFieldErrors(p.email, p.password)).length
  )
    return null;
  return {
    email: (p.email as string).trim(),
    password: p.password as string,
    next,
  };
}
