import { z } from "zod";

// Validated draft RPC DTOs, not generated database types. No network/client or
// activation switch lives here. Unknown/private fields are stripped by Zod.
const id = z.string().uuid();
const minor = z.number().int().min(0).max(9000000000000000);
export const catalogPackageSchema = z.object({
  id,
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  revision_id: id,
  title: z.string().min(1).max(200),
  duration_days: z.number().int().min(1).max(365),
  nights: z.number().int().min(0).max(364),
  agency_id: id,
  agency_name: z.string(),
  agency_slug: z.string(),
  min_travelers: z.number().int().min(1).max(10000),
  max_travelers: z.number().int().min(1).max(10000),
  last_reconfirmed_at: z.string().datetime({ offset: true }),
  price_status: z.string(),
  result_source: z.literal("organic"),
});
export const packageDetailSchema = z.object({
  id,
  slug: z.string(),
  revision_id: id,
  title: z.string(),
  description: z.string(),
  duration_days: z.number().int().min(1).max(365),
  nights: z.number().int().nonnegative(),
  agency: z.object({ name: z.string(), slug: z.string() }),
  inclusions: z.array(z.string()),
  exclusions: z.array(z.string()),
  media: z.array(
    z.object({
      url: z
        .string()
        .url()
        .refine((url) => new URL(url).protocol === "https:"),
      alt: z.string(),
      credit: z.string(),
      license: z.string(),
    }),
  ),
  itinerary: z.array(
    z.object({
      day: z.number().int().positive(),
      title: z.string(),
      notes: z.string(),
    }),
  ),
  destinations: z.array(z.object({ id, name: z.string(), slug: z.string() })),
  last_reconfirmed_at: z.string().datetime({ offset: true }),
  availability_status: z.string(),
});
export const quoteResponseSchema = z.discriminatedUnion("complete", [
  z.object({
    complete: z.literal(true),
    package_id: id,
    revision_id: id,
    price_rule_id: id,
    currency: z.literal("NPR"),
    total_minor: minor,
    travelers: z.number().int().min(1).max(10000),
    basis: z.enum(["per_person", "per_group"]),
    whole_trip_budget_known: z.boolean(),
    availability_status: z.enum([
      "not_checked",
      "agency_confirmed",
      "requires_confirmation",
    ]),
    quoted_at: z.string().datetime({ offset: true }),
  }),
  z.object({
    complete: z.literal(false),
    reason: z.string(),
    total_minor: z.null().optional(),
  }),
]);

export function readReviewedQuote(
  input: unknown,
  expected: { packageId: string; revisionId: string; travelers: number },
) {
  const result = quoteResponseSchema.safeParse(input);
  if (!result.success) return null;
  if (
    result.data.complete &&
    (result.data.package_id !== expected.packageId ||
      result.data.revision_id !== expected.revisionId ||
      result.data.travelers !== expected.travelers)
  )
    return null;
  return result.data;
}
export interface ReviewedPublicRpcTransport {
  catalogDestinations(args: { p_limit: number }): Promise<unknown>;
  catalogPackages(args: {
    p_destination: string | null;
    p_limit: number;
  }): Promise<unknown>;
  packageDetail(args: { p_package: string }): Promise<unknown>;
  quotePackage(args: {
    p_package: string;
    p_travelers: number;
    p_start: string | null;
  }): Promise<unknown>;
  sponsoredPackages(args: {
    p_surface: string;
    p_destination: string | null;
    p_limit: number;
  }): Promise<unknown>;
}
// Inquiry intentionally has no transport implementation. A future server-only
// endpoint must own identity, consent, CSRF, retention, abuse HMAC and tenant
// derivation; the browser must never call submit_inquiry or receive a service key.
