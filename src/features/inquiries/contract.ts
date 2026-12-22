import { z } from "zod";
import { validDate } from "@/features/search/query";
// Prepared request contract only. No public handler, storage or sending path.
export const inquiryRequestSchema = z
  .object({
    packageId: z.string().uuid(),
    requestId: z.string().uuid(),
    travelers: z.number().int().min(1).max(10000),
    startsOn: z.string().refine(validDate, "Choose a valid travel date."),
    name: z.string().trim().min(1).max(100),
    email: z.string().email().max(254).optional(),
    phone: z
      .string()
      .min(6)
      .max(40)
      .regex(/^[+]?[0-9][0-9 ()-]+$/)
      .optional(),
    message: z.string().max(4000).optional(),
    consentVersion: z.string().trim().min(1).max(100),
  })
  .strict()
  .refine(
    (data) => !!data.email || !!data.phone,
    "Provide an email or phone number.",
  );
