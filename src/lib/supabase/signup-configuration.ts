import "server-only";
import { z } from "zod";
import {
  CONFIRM_PATH,
  GHUMNE_ORIGIN,
} from "@/features/auth/confirmation-policy";

// No hosted policy has been verified. Missing/invalid configuration stays held.
// Mock configuration can render the form but CANNOT authorize an Auth request.
const schema = z
  .object({
    status: z.enum(["mock", "reviewed"]),
    projectRef: z.literal("enyfguwoqhcprqeuhain"),
    confirmationRequired: z.literal(true),
    confirmationRedirect: z.literal(`${GHUMNE_ORIGIN}${CONFIRM_PATH}`),
    emailFlowReviewed: z.literal(true),
    passwordPolicy: z
      .object({
        minLength: z.number().int().min(1).max(128),
        requiredCharacters: z
          .array(
            z
              .object({
                label: z
                  .string()
                  .min(1)
                  .max(60)
                  .regex(/^[a-zA-Z0-9 ,'-]+$/),
                characters: z.string().min(1).max(256),
              })
              .strict(),
          )
          .max(8),
      })
      .strict(),
  })
  .strict();

export function getSignupConfiguration() {
  try {
    const raw = process.env.GHUMNE_SIGNUP_CONFIGURATION;
    if (!raw || raw.length > 8192) return null;
    const result = schema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
