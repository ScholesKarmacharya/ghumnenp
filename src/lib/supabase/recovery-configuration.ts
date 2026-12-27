import "server-only";
import { z } from "zod";
import { GHUMNE_ORIGIN } from "@/features/auth/confirmation-policy";

// Independent from signup readiness. Unknown policy can never authorize reset.
// Mock mode may render forms but cannot make any provider request.
const schema = z
  .object({
    status: z.enum(["mock", "reviewed"]),
    projectRef: z.literal("enyfguwoqhcprqeuhain"),
    recoveryRedirect: z.literal(`${GHUMNE_ORIGIN}/reset-password`),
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
      .strict()
      .nullable(),
  })
  .strict();
export function getRecoveryConfiguration() {
  try {
    const raw = process.env.GHUMNE_RECOVERY_CONFIGURATION;
    if (!raw || raw.length > 8192) return null;
    const result = schema.safeParse(JSON.parse(raw));
    return result.success ? result.data : null;
  } catch {
    return null;
  }
}
