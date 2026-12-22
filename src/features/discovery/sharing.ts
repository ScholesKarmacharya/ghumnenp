import { normalizePackageSearch, searchParams } from "@/features/search/query";
export const CANONICAL_ORIGIN = "https://ghumnenp.vercel.app";
export function canonicalShareUrl(
  input: string,
  includeTripPreferences = false,
): string | null {
  try {
    const url = new URL(input, CANONICAL_ORIGIN);
    if (url.origin !== CANONICAL_ORIGIN || url.username || url.password)
      return null;
    const path = url.pathname;
    if (
      !/^(\/|\/destinations(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?|\/packages(?:\/compare)?|\/agencies(?:\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/packages\/[a-z0-9]+(?:-[a-z0-9]+)*)?)?)$/.test(
        path,
      )
    )
      return null;
    const out = new URL(path, CANONICAL_ORIGIN);
    if (
      path === "/packages" ||
      path === "/packages/compare" ||
      path.includes("/packages/")
    ) {
      const allowed = [
        "destination",
        "departure",
        "travelers",
        "minBudget",
        "maxBudget",
        "minDays",
        "maxDays",
        "startsOn",
        "endsOn",
        "season",
        "interests",
        "type",
        "availability",
        "sort",
        "page",
        "compare",
      ];
      const query = normalizePackageSearch(
        Object.fromEntries(
          [...url.searchParams].filter(([key]) => allowed.includes(key)),
        ),
      );
      if (includeTripPreferences) {
        if (query.issues.length) return null;
        out.search = searchParams(query, { page: 1 }).toString();
      } else if (path === "/packages/compare" && query.compare.length)
        out.searchParams.set("compare", query.compare.join(","));
    }
    return out.href;
  } catch {
    return null;
  }
}
export function selectedBriefText(brief: string, fields: readonly string[]) {
  const allowed = new Set([
    "Destination idea",
    "Starting hub",
    "Season preference",
    "Travelers",
    "Duration preference",
    "Total group budget preference",
    "Interests",
    "Requested departure",
    "Requested return",
    "Dates",
    "Group type preference",
  ]);
  return [
    "Ghumne — my selected trip preferences",
    ...brief.split("\n").filter((line) => {
      const key = line.slice(0, line.indexOf(":"));
      return allowed.has(key) && fields.includes(key);
    }),
    "Planning preferences only, not a booking or confirmed price.",
  ].join("\n");
}
