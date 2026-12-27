import type { SearchInput } from "@/features/home/planning";

export const interests = [
  "trekking",
  "wildlife",
  "heritage",
  "monasteries",
  "wellness",
  "rivers",
] as const;
export const packageTypes = [
  "trek",
  "culture",
  "wildlife",
  "overland",
  "wellness",
] as const;
export type PackageSearch = {
  destination: string;
  departure: string;
  travelers: number;
  minBudget: number | null;
  maxBudget: number | null;
  minDays: number | null;
  maxDays: number | null;
  startsOn: string;
  endsOn: string;
  season: string;
  interests: string[];
  type: string;
  availability: "any" | "confirmed";
  sort: "relevance" | "price" | "price-desc" | "duration";
  page: number;
  compare: string[];
  issues: string[];
};
export function slug(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, "-").slice(0, 100);
}
const aliases: Record<string, string> = {
  "upper-mustang": "mustang",
  "pokhara-valley": "pokhara",
  "rara-lake": "rara",
  "bandipur-ridge": "bandipur",
  "annapurna-region": "annapurna",
};
export function destinationSlug(value: string) {
  const key = slug(value);
  return Object.hasOwn(aliases, key) ? aliases[key]! : key;
}
export function moneyFromNpr(value: string): number | null {
  if (!/^\d{1,14}(\.\d{1,2})?$/.test(value)) return null;
  const [whole = "0", fraction = ""] = value.split(".");
  const minor = BigInt(whole) * BigInt(100) + BigInt(fraction.padEnd(2, "0"));
  return minor <= BigInt(9000000000000000) ? Number(minor) : null;
}
export function moneyToNpr(value: number) {
  const n = BigInt(value);
  return `${n / BigInt(100)}.${String(n % BigInt(100)).padStart(2, "0")}`;
}
export function validDate(value: string) {
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(`${value}T00:00:00Z`)) &&
    new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) === value
  );
}
export function nepalToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}
export function normalizePackageSearch(
  input: SearchInput,
  today = nepalToday(),
): PackageSearch {
  return validatePackageSearch(input, today).search;
}

// Separate frontend feedback; the PackageSearch/repository contract is unchanged.
export function validatePackageSearch(
  input: SearchInput,
  today = nepalToday(),
) {
  const issues: string[] = [];
  const fieldErrors: Record<string, string> = {};
  function issue(field: string, message: string) {
    issues.push(message);
    fieldErrors[field] ??= message;
  }
  function scalar(key: string) {
    const value = input[key];
    if (Array.isArray(value)) {
      issue(
        key === "q" ? "destination" : key === "hub" ? "departure" : key,
        `Use a single ${key} value.`,
      );
      return "";
    }
    return value?.trim() ?? "";
  }
  function integer(key: string, fallback: number | null, max: number) {
    const v = scalar(key);
    if (!v) return fallback;
    const n = Number(v);
    if (!/^\d+$/.test(v) || !Number.isInteger(n) || n < 1 || n > max) {
      issue(
        key,
        key === "travelers"
          ? "Enter a whole number of travelers from 1 to 10,000."
          : key === "page"
            ? "Choose a valid results page."
            : "Enter a whole number of days from 1 to 365.",
      );
      return fallback;
    }
    return n;
  }
  function budget(key: string) {
    const value = scalar(key);
    if (!value) return null;
    const amount = moneyFromNpr(value);
    if (amount === null)
      issue(
        key,
        "Enter a nonnegative NPR amount with at most two decimal places, within the supported limit.",
      );
    return amount;
  }
  const rawDestination = scalar("destination") || scalar("q");
  const destination = destinationSlug(rawDestination);
  if (destination && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(destination))
    issue("destination", "Use a destination name such as Mustang or Pokhara.");
  const minBudget = budget("minBudget"),
    maxBudget = budget("maxBudget");
  const minDays = integer("minDays", null, 365),
    maxDays = integer("maxDays", null, 365);
  if (minBudget !== null && maxBudget !== null && minBudget > maxBudget)
    issue("maxBudget", "Maximum budget must be at least the minimum budget.");
  if (minDays !== null && maxDays !== null && minDays > maxDays)
    issue("maxDays", "Maximum duration must be at least the minimum duration.");
  const startsOn = scalar("startsOn"),
    endsOn = scalar("endsOn");
  if (startsOn && (!validDate(startsOn) || startsOn < today))
    issue("startsOn", "Choose a valid departure date today or later in Nepal.");
  if (endsOn && (!validDate(endsOn) || !startsOn || endsOn < startsOn))
    issue("endsOn", "Choose an end date on or after the departure date.");
  const rawInterests = input.interests;
  const selected = [
    ...new Set(
      (Array.isArray(rawInterests) ? rawInterests : [rawInterests ?? ""])
        .flatMap((value) => value.split(","))
        .filter(Boolean),
    ),
  ];
  if (
    selected.some((value) => !(interests as readonly string[]).includes(value))
  )
    issue("interests", "Choose supported travel interests.");
  const type = scalar("type");
  if (type && !(packageTypes as readonly string[]).includes(type))
    issue("type", "Choose a supported package type.");
  const availability = scalar("availability");
  if (availability && !["any", "confirmed"].includes(availability))
    issue("availability", "Choose a supported availability filter.");
  if (availability === "confirmed" && !startsOn)
    issue("startsOn", "Choose a departure date to check availability.");
  const sort = scalar("sort");
  if (sort && !["relevance", "price", "price-desc", "duration"].includes(sort))
    issue("sort", "Choose a supported sort order.");
  const compare = [
    ...new Set(
      scalar("compare")
        .split(",")
        .filter((value) => /^[a-z0-9-]{1,100}$/.test(value)),
    ),
  ].slice(0, 4);
  const search: PackageSearch = {
    destination,
    departure: slug(scalar("departure") || scalar("hub")),
    travelers: integer("travelers", 2, 10000) ?? 2,
    minBudget,
    maxBudget,
    minDays,
    maxDays,
    startsOn,
    endsOn,
    season: scalar("season").slice(0, 20),
    interests: selected.filter((value) =>
      (interests as readonly string[]).includes(value),
    ),
    type,
    availability: availability === "confirmed" ? "confirmed" : "any",
    sort:
      sort === "price" || sort === "price-desc" || sort === "duration"
        ? sort
        : "relevance",
    page: integer("page", 1, 100000) ?? 1,
    compare,
    issues,
  };
  return { search, fieldErrors };
}
export function searchParams(
  search: PackageSearch,
  patch: Partial<PackageSearch> = {},
) {
  const value = { ...search, ...patch };
  const params = new URLSearchParams();
  for (const key of [
    "destination",
    "departure",
    "startsOn",
    "endsOn",
    "season",
    "type",
  ] as const)
    if (value[key]) params.set(key, value[key]);
  params.set("travelers", String(value.travelers));
  for (const key of ["minDays", "maxDays"] as const)
    if (value[key] !== null) params.set(key, String(value[key]));
  for (const key of ["minBudget", "maxBudget"] as const)
    if (value[key] !== null) params.set(key, moneyToNpr(value[key]));
  if (value.interests.length)
    params.set("interests", value.interests.join(","));
  if (value.availability !== "any")
    params.set("availability", value.availability);
  if (value.sort !== "relevance") params.set("sort", value.sort);
  if (value.page > 1) params.set("page", String(value.page));
  if (value.compare.length) params.set("compare", value.compare.join(","));
  return params;
}
export function packageSearchHref(
  search: PackageSearch,
  patch: Partial<PackageSearch> = {},
  base = "/packages",
) {
  return `${base}?${searchParams(search, patch)}`;
}

export function tripBriefSearchHref(data: FormData) {
  const budget =
    String(data.get("budget") ?? "")
      .replaceAll(",", "")
      .match(/\d+/g) ?? [];
  const duration = String(data.get("duration") ?? "").match(/\d+/g) ?? [];
  const search = normalizePackageSearch({
    destination: String(data.get("destination") ?? ""),
    departure: String(data.get("hub") ?? ""),
    season: String(data.get("season") ?? ""),
    travelers: String(data.get("travelers") ?? ""),
    minBudget:
      data.get("customBudget") ||
      String(data.get("budget") ?? "").startsWith("Under")
        ? "0"
        : budget[0],
    maxBudget:
      String(data.get("customBudget") ?? "") ||
      (String(data.get("budget") ?? "").startsWith("Under")
        ? budget[0]
        : budget[1]),
    minDays: duration[0],
    maxDays: duration[1],
    startsOn: String(data.get("startsOn") ?? ""),
    endsOn: String(data.get("endsOn") ?? ""),
    interests: data
      .getAll("interests")
      .map((value) => String(value).toLowerCase())
      .join(","),
  });
  return packageSearchHref(search);
}
