import { z } from "zod";
import { validDate, nepalToday } from "@/features/search/query";
import {
  districtId,
  localId,
  passportProgress,
  type PassportRecords,
} from "./passport";
export const personalities = [
  "Adventure traveler",
  "Nature lover",
  "Culture explorer",
  "Solo traveler",
  "Weekend traveler",
] as const;
export const passportInterests = [
  "Nature",
  "Heritage",
  "Trekking",
  "Wildlife",
  "Food",
  "Photography",
] as const;
const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((v) => !/[\u0000-\u001f]/.test(v), "Remove control characters.");
export const personalDetailsSchema = z
  .object({
    fullName: text(80).min(1, "Enter your full name."),
    birthDate: z
      .string()
      .refine(
        (v) => !v || (validDate(v) && v >= "1900-01-01" && v <= nepalToday()),
        "Choose a valid past or present date, or leave this private field blank.",
      ),
    home: text(100),
    interests: z.array(z.enum(passportInterests)).max(6),
    personality: z.union([z.enum(personalities), z.literal("")]),
    photo: z
      .string()
      .max(110000)
      .refine(
        (v) =>
          !v ||
          /^data:image\/(?:jpeg|png|webp);base64,[a-zA-Z0-9+/=]+$/.test(v),
        "Choose a supported local photo.",
      ),
  })
  .strict();
export const passportProfileSchema = personalDetailsSchema
  .extend({
    id: localId,
    createdAt: z.string().datetime(),
    reference: z.string().regex(/^LOCAL-NP-[A-F0-9]{32}$/),
    source: z.literal("device-local-demonstration"),
  })
  .strict()
  .refine(
    (p) => p.reference === "LOCAL-NP-" + p.id.replaceAll("-", "").toUpperCase(),
    "Local reference does not match this record.",
  );
export type PassportProfile = z.infer<typeof passportProfileSchema>;
export const personalStoreSchema = z
  .object({ version: z.literal(1), profile: passportProfileSchema.nullable() })
  .strict();
export type PersonalStore = z.infer<typeof personalStoreSchema>;
export const emptyPersonal: PersonalStore = { version: 1, profile: null };
export function publicPassportSummary(
  profile: PassportProfile,
  p: PassportRecords,
) {
  void profile;
  const progress = passportProgress(p);
  // No name, DOB, home, photo, reference, dates, notes or claim codes by default.
  return `My Ghumne travel collection\n${progress.districts}/77 self-recorded districts · ${progress.provinces}/7 provinces\nRecreational, device-local collection; not verified travel.`;
}
export type ClaimStatus =
  | "upcoming"
  | "in-progress"
  | "completed"
  | "cancelled"
  | "verification-pending"
  | "disputed";
export const demoBookingSchema = z
  .object({
    id: localId,
    traveler: localId,
    title: text(100).min(1),
    districts: z.array(districtId).min(1).max(10),
    completedDistricts: z.array(districtId).max(10),
    status: z.enum([
      "upcoming",
      "in-progress",
      "completed",
      "cancelled",
      "verification-pending",
      "disputed",
    ]),
    date: z.string().refine(validDate),
    code: text(100),
    expires: z.number().int().nonnegative(),
    claimed: z.boolean(),
  })
  .strict()
  .refine(
    (b) =>
      new Set(b.districts).size === b.districts.length &&
      new Set(b.completedDistricts).size === b.completedDistricts.length &&
      b.completedDistricts.every((d) => b.districts.includes(d)),
  );
export const demoClaimSchema = z
  .object({
    booking: localId,
    traveler: localId,
    districts: z.array(districtId).min(1).max(10),
    date: z.string().refine(validDate),
    source: z.literal("agency-demonstration"),
  })
  .strict();
export const claimStoreSchema = z
  .object({
    version: z.literal(1),
    bookings: z.array(demoBookingSchema).max(20),
    claims: z.array(demoClaimSchema).max(20),
  })
  .strict()
  .refine(
    (s) =>
      new Set(s.bookings.map((b) => b.id)).size === s.bookings.length &&
      new Set(s.claims.map((c) => c.booking)).size === s.claims.length &&
      s.claims.every((c) =>
        s.bookings.some(
          (b) =>
            b.id === c.booking &&
            b.traveler === c.traveler &&
            b.claimed &&
            b.status === "completed" &&
            c.districts.length === b.completedDistricts.length &&
            c.districts.every((d) => b.completedDistricts.includes(d)),
        ),
      ),
  );
export type ClaimStore = z.infer<typeof claimStoreSchema>;
export const emptyClaims: ClaimStore = { version: 1, bookings: [], claims: [] };
export function claimDemonstration(
  store: ClaimStore,
  code: string,
  traveler: string,
  now: number,
) {
  const booking = store.bookings.find((b) => b.code === code.trim());
  const state = !booking
    ? "invalid"
    : booking.traveler !== traveler
      ? "wrong-traveler"
      : booking.claimed
        ? "already-collected"
        : now >= booking.expires
          ? "expired"
          : booking.status !== "completed" || !booking.completedDistricts.length
            ? "ineligible-booking"
            : "success";
  if (state !== "success" || !booking) return { state, data: store };
  return {
    state,
    data: {
      ...store,
      bookings: store.bookings.map((b) =>
        b.id === booking.id ? { ...b, claimed: true } : b,
      ),
      claims: [
        ...store.claims,
        {
          booking: booking.id,
          traveler: booking.traveler,
          districts: [...booking.completedDistricts],
          date: booking.date,
          source: "agency-demonstration" as const,
        },
      ],
    },
  };
}
export function collectionProgress(
  records: PassportRecords,
  claims: ClaimStore,
  traveler?: string,
) {
  const own = claims.claims.filter((c) => c.traveler === traveler);
  const demoDistricts = [...new Set(own.flatMap((c) => c.districts))];
  const combined = {
    ...records,
    visits: [...new Set([...records.visits, ...demoDistricts])],
  };
  return {
    ...passportProgress(combined),
    demoDistricts,
    verified: 0,
    demonstrationVisits: own.length,
    visitRecords:
      records.memories.length + own.reduce((n, c) => n + c.districts.length, 0),
  };
}
