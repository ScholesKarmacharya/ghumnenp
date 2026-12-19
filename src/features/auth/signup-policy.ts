import { z } from "zod";

export const SIGNUP_PATH = "/auth/signup";
export type PasswordPolicy = {
  minLength: number;
  requiredCharacters: { label: string; characters: string }[];
};
export type SignupFields = {
  email?: string;
  password?: string;
  confirmPassword?: string;
};
export type SignupState = "check_email" | "invalid" | "unavailable";

export function passwordGuidance(policy: PasswordPolicy) {
  return `Use at least ${policy.minLength} characters${
    policy.requiredCharacters.length
      ? `, including ${policy.requiredCharacters.map((group) => group.label).join(", ")}`
      : ""
  }. Passwords are kept exactly as entered.`;
}

// Policy must come from reviewed server configuration, never a guessed hosted
// default. The upper bound is a request resource limit, not a strength claim.
export function signupFieldErrors(
  email: unknown,
  password: unknown,
  confirmPassword: unknown,
  policy: PasswordPolicy,
): SignupFields {
  const errors: SignupFields = {};
  if (
    typeof email !== "string" ||
    !z.email().max(254).safeParse(email.trim()).success
  )
    errors.email = "Enter a valid email address.";
  if (
    typeof password !== "string" ||
    Array.from(password).length < policy.minLength ||
    password.length > 1024 ||
    policy.requiredCharacters.some(
      (group) =>
        !Array.from(password).some((character) =>
          group.characters.includes(character),
        ),
    )
  )
    errors.password = `Check the password guidance. Maximum length is 1,024 characters.`;
  if (
    typeof confirmPassword !== "string" ||
    !confirmPassword ||
    confirmPassword !== password
  )
    errors.confirmPassword = "Enter the same password in both fields.";
  return errors;
}

export function parseSignupPayload(value: unknown, policy: PasswordPolicy) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const input = value as Record<string, unknown>;
  if (
    Object.keys(input).some(
      (key) => !["email", "password", "confirmPassword"].includes(key),
    ) ||
    Object.keys(
      signupFieldErrors(
        input.email,
        input.password,
        input.confirmPassword,
        policy,
      ),
    ).length
  )
    return null;
  return {
    email: (input.email as string).trim(),
    password: input.password as string,
  };
}
