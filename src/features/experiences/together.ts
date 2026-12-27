import { z } from "zod";
import { validDate, nepalToday } from "@/features/search/query";
import { districtId, localId } from "./passport";
import { destinations } from "@/features/discovery/destinations";
import { canonicalShareUrl } from "@/features/discovery/sharing";
export const groupInterests = [
  "Nature",
  "Heritage",
  "Food",
  "Hiking",
  "Photography",
  "Relaxation",
] as const;
const line = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((s) => !/[\u0000-\u001f]/.test(s), "Use a single line.");
export const requestStatuses = [
  "unavailable",
  "pending",
  "accepted",
  "declined",
  "withdrawn",
] as const;
export const groupDraftSchema = z
  .object({
    id: localId,
    title: line(100).min(3),
    district: districtId,
    destination: line(100).min(2),
    departure: line(80).min(2),
    start: z.string().refine(validDate, "Choose a valid date."),
    duration: z.number().int().min(1).max(60),
    budgetMinor: z.number().int().min(0).max(100000000),
    maxGroup: z.number().int().min(2).max(20),
    interests: z.array(z.enum(groupInterests)).max(6),
    description: z.string().trim().min(10).max(1000),
    preferences: z.string().trim().max(500),
    adultsOnly: z.literal(true),
    updatedAt: z.string().datetime(),
    itinerary: z.string().trim().max(2000),
    requirements: z.string().trim().max(1000),
    request: z.enum(requestStatuses),
    members: z.array(line(40).min(1)).min(1).max(20),
    shortlist: z
      .array(
        z
          .string()
          .refine(
            (id) => destinations.some((d) => d.slug === id),
            "Choose an existing destination guide.",
          ),
      )
      .max(4),
    vote: z.string().max(20),
    expenses: z
      .array(
        z
          .object({
            label: line(60).min(1),
            amountMinor: z.number().int().min(0).max(100000000),
          })
          .strict(),
      )
      .max(12),
    packages: z
      .array(
        z
          .object({
            id: line(100).min(1),
            title: line(100).min(1),
            href: z
              .string()
              .max(1800)
              .regex(
                /^\/agencies\/[a-z0-9]+(?:-[a-z0-9]+)*\/packages\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\?[a-zA-Z0-9%&=,._-]*)?$/,
              )
              .refine((href) => {
                const clean = canonicalShareUrl(href, true);
                if (!clean) return false;
                const url = new URL(clean);
                return url.pathname + url.search === href;
              }, "Use a canonical public package reference without private query values."),
          })
          .strict(),
      )
      .max(4),
    packageVote: line(100),
    safetyDraft: z.enum(["none", "report", "block"]),
  })
  .strict()
  .refine(
    (g) => g.members.length <= g.maxGroup,
    "Member count exceeds the draft limit.",
  )
  .refine(
    (g) =>
      !g.vote ||
      g.shortlist.includes(g.vote as GroupDraft["shortlist"][number]),
    "Vote must refer to the shortlist.",
  )
  .refine(
    (g) => !g.packageVote || g.packages.some((p) => p.id === g.packageVote),
    "Package vote must refer to a saved reference.",
  )
  .refine(
    (g) =>
      new Set(g.shortlist).size === g.shortlist.length &&
      new Set(g.packages.map((p) => p.id)).size === g.packages.length,
    "Do not duplicate shortlist references.",
  );
// Explicit interface avoids a circular inference in the shortlist refinement.
export type GroupDraft = {
  id: string;
  title: string;
  district: string;
  destination: string;
  departure: string;
  start: string;
  duration: number;
  budgetMinor: number;
  maxGroup: number;
  interests: (typeof groupInterests)[number][];
  description: string;
  preferences: string;
  adultsOnly: true;
  updatedAt: string;
  itinerary: string;
  requirements: string;
  request: (typeof requestStatuses)[number];
  members: string[];
  shortlist: string[];
  vote: string;
  expenses: { label: string; amountMinor: number }[];
  safetyDraft: "none" | "report" | "block";
  packages: { id: string; title: string; href: string }[];
  packageVote: string;
};
export const togetherSchema = z
  .object({ version: z.literal(1), drafts: z.array(groupDraftSchema).max(20) })
  .strict()
  .refine(
    (p) => new Set(p.drafts.map((g) => g.id)).size === p.drafts.length,
    "Duplicate draft identifiers.",
  );
export type TogetherRecords = z.infer<typeof togetherSchema>;
export const emptyTogether: TogetherRecords = { version: 1, drafts: [] };
export type TogetherFilters = {
  term: string;
  departure: string;
  date: string;
  duration: string;
  group: string;
  budget: string;
  interest: string;
  type: string;
};
export function filterGroupDrafts(
  drafts: readonly GroupDraft[],
  f: TogetherFilters,
) {
  return drafts.filter(
    (g) =>
      (!f.term ||
        `${g.destination} ${g.title}`
          .toLowerCase()
          .includes(f.term.trim().toLowerCase())) &&
      (!f.departure ||
        g.departure.toLowerCase().includes(f.departure.trim().toLowerCase())) &&
      (!f.date || g.start === f.date) &&
      (!f.duration || g.duration <= Number(f.duration)) &&
      (!f.group || g.maxGroup >= Number(f.group)) &&
      (!f.budget || g.budgetMinor <= Math.round(Number(f.budget) * 100)) &&
      (!f.interest ||
        g.interests.includes(f.interest as GroupDraft["interests"][number])) &&
      f.type !== "agency",
  );
}
export function groupEstimate(g: GroupDraft) {
  const totalMinor = g.expenses.reduce((n, e) => n + e.amountMinor, 0);
  return {
    totalMinor,
    perPersonMinor: Math.ceil(totalMinor / g.members.length),
    remainingDraftPlaces: Math.max(0, g.maxGroup - g.members.length),
  };
}
export function groupPlanningText(g: GroupDraft) {
  // Deliberately no member names, private notes, contact info, UUID or private URL.
  return `Private planning idea from Ghumne (not published)\n${g.destination} · from ${g.departure}\nPreferred ${g.start}, ${g.duration} days\nEstimated budget NPR ${(g.budgetMinor / 100).toLocaleString("en-NP")} per traveler; not an agency quote.\nNo group membership or availability is confirmed.`;
}
export function canReviewDraft(start: string) {
  return validDate(start) && start >= nepalToday();
}
