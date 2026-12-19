import { hubs, seasons, type SearchInput } from "@/features/home/planning";
import { moneyToNpr, searchParams, type PackageSearch } from "./query";

export const filterResetHelp =
  "Clearing filters discards filter edits and keeps your applied group size and comparison selections. Clear comparison separately.";

export const filterFields = [
  "destination",
  "departure",
  "travelers",
  "minBudget",
  "maxBudget",
  "minDays",
  "maxDays",
  "startsOn",
  "endsOn",
  "type",
  "availability",
  "sort",
] as const;
export type FilterField = (typeof filterFields)[number];
export type FilterDraft = Record<FilterField, string> & { interests: string[] };

export function filterDraft(
  search: PackageSearch,
  input: SearchInput = {},
  errors: Record<string, string> = {},
): FilterDraft {
  const scalar = (key: FilterField, fallback: string) =>
    typeof input[key] === "string" ? input[key] : fallback;
  const numeric = (key: FilterField, fallback: string) => {
    const value = scalar(key, fallback);
    return /^-?\d*(\.\d*)?$/.test(value) ? value : "";
  };
  return {
    destination: errors.destination
      ? scalar("destination", search.destination)
      : search.destination,
    departure: errors.departure
      ? scalar("departure", search.departure)
      : search.departure,
    travelers: numeric("travelers", String(search.travelers)),
    minBudget: numeric(
      "minBudget",
      search.minBudget === null ? "" : moneyToNpr(search.minBudget),
    ),
    maxBudget: numeric(
      "maxBudget",
      search.maxBudget === null ? "" : moneyToNpr(search.maxBudget),
    ),
    minDays: numeric("minDays", String(search.minDays ?? "")),
    maxDays: numeric("maxDays", String(search.maxDays ?? "")),
    startsOn: /^\d{4}-\d{2}-\d{2}$/.test(search.startsOn)
      ? search.startsOn
      : "",
    endsOn: /^\d{4}-\d{2}-\d{2}$/.test(search.endsOn) ? search.endsOn : "",
    interests: [...search.interests],
    type: search.type,
    availability: search.availability,
    sort: search.sort,
  };
}

// Comparison/page changes must not discard unsubmitted filters. Browser history
// that changes applied filters resets the draft to that URL's filter snapshot.
export function filterSnapshotKey(
  search: PackageSearch,
  errors: Record<string, string>,
  input: SearchInput = {},
) {
  const params = searchParams(search, { compare: [], page: 1 });
  return JSON.stringify([
    params.toString(),
    Object.entries(errors)
      .filter(([field]) => field !== "compare" && field !== "page")
      .map(([field, error]) => [field, error, input[field]]),
  ]);
}

export function clearedPackageFilters(search: PackageSearch): PackageSearch {
  return {
    ...search,
    destination: "",
    departure: "",
    minBudget: null,
    maxBudget: null,
    minDays: null,
    maxDays: null,
    startsOn: "",
    endsOn: "",
    interests: [],
    type: "",
    availability: "any",
    sort: "relevance",
    season: "",
    page: 1,
    issues: [],
  };
}

export function packagePlannerHandoff(search: PackageSearch) {
  const params = new URLSearchParams();
  if (search.destination && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(search.destination))
    params.set("q", search.destination);
  if (
    Number.isInteger(search.travelers) &&
    search.travelers >= 1 &&
    search.travelers <= 10000
  )
    params.set("travelers", String(search.travelers));
  const hub = hubs.find(
    (value) => value.toLowerCase().replaceAll(" ", "-") === search.departure,
  );
  const season = seasons.find(
    (value) => value.toLowerCase() === search.season.toLowerCase(),
  );
  if (hub) params.set("hub", hub);
  if (season) params.set("season", season);
  return {
    href: `/?${params.toString()}#trip-finder`,
    unsupportedDeparture: !!search.departure && !hub,
  };
}
