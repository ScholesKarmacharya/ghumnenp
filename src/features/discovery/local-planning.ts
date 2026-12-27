import { destinations } from "./destinations";
export type DevicePlan = {
  id: string;
  title: string;
  brief: string;
  createdAt: number;
};
export const DESTINATIONS_KEY = "ghumne.favorite-destinations.v1";
export const PLANS_KEY = "ghumne.personal-plans.v1";
export function favoriteDestinations(raw: string) {
  try {
    const a: unknown = JSON.parse(raw);
    return Array.isArray(a)
      ? [
          ...new Set(
            a.filter(
              (s): s is string =>
                typeof s === "string" && destinations.some((d) => d.slug === s),
            ),
          ),
        ].slice(0, 12)
      : [];
  } catch {
    return [];
  }
}
export function devicePlans(raw: string): DevicePlan[] {
  try {
    const a: unknown = JSON.parse(raw);
    return Array.isArray(a)
      ? a
          .filter((p): p is DevicePlan =>
            Boolean(
              p &&
              typeof p === "object" &&
              typeof p.id === "string" &&
              /^[a-z0-9-]{1,80}$/.test(p.id) &&
              typeof p.title === "string" &&
              p.title.length <= 100 &&
              typeof p.brief === "string" &&
              p.brief.length <= 8000 &&
              typeof p.createdAt === "number" &&
              Number.isFinite(p.createdAt),
            ),
          )
          .slice(0, 10)
      : [];
  } catch {
    return [];
  }
}
export function storableBrief(brief: string) {
  const fields = new Set([
    "Destination idea",
    "Starting hub",
    "Season preference",
    "Travelers",
    "Duration preference",
    "Total group budget preference",
    "Custom maximum group budget",
    "Interests",
    "Requested departure",
    "Requested return",
    "Dates",
    "Group type preference",
  ]);
  return [
    "Ghumne — personal trip preferences",
    ...brief.split("\n").filter((line) => fields.has(line.split(":")[0]!)),
    "Planning preferences only, not an agency offer, quote or booking.",
  ]
    .join("\n")
    .slice(0, 8000);
}
