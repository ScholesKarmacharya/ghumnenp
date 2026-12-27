import "server-only";
import { z } from "zod";
const schema = z
  .object({
    status: z.enum(["mock", "reviewed"]),
    projectRef: z.literal("enyfguwoqhcprqeuhain"),
    identityApiReviewed: z.literal(true),
  })
  .strict();
export function accountOperationsEnabled() {
  return mode() === "reviewed";
}
export function accountMockMode() {
  return mode() === "mock";
}
function mode(): "mock" | "reviewed" | null {
  try {
    const raw = process.env.GHUMNE_ACCOUNT_CONFIGURATION;
    if (!raw || raw.length > 1024) return null;
    const p = schema.safeParse(JSON.parse(raw));
    return p.success ? p.data.status : null;
  } catch {
    return null;
  }
}
