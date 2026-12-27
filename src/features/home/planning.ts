export const hubs = [
  "Kathmandu",
  "Pokhara",
  "Biratnagar",
  "Custom route",
] as const;
export const seasons = ["Spring", "Autumn", "Winter", "Summer"] as const;
export type HomeSearch = {
  q: string;
  hub: string;
  season: string;
  travelers: number;
};
export type SearchInput = Record<string, string | string[] | undefined>;
export const durations = [
  "3–5 days",
  "6–9 days",
  "10–14 days",
  "15+ days",
  "1–2 days",
] as const;
export const budgets = [
  "NPR 30,000–50,000",
  "NPR 50,000–100,000",
  "NPR 100,000–200,000",
  "NPR 200,000+",
  "Under NPR 10,000",
  "NPR 10,000–15,000",
  "NPR 15,000–30,000",
  "NPR 100,000+",
] as const;
export const interests = [
  "Trekking",
  "Wildlife",
  "Monasteries",
  "Heritage",
  "Wellness",
  "Rivers",
] as const;
export type JourneyDestination =
  "mustang" | "annapurna" | "chitwan" | "rara" | "bandipur" | "everest";
export type PlannerPreferences = HomeSearch & {
  duration: string;
  budget: string;
  interests: string[];
};

export function normalizePlannerPreferences(
  input: SearchInput,
): PlannerPreferences {
  const selected =
    typeof input.interests === "string"
      ? input.interests.split(",")
      : undefined;
  return {
    ...normalizeHomeSearch(input),
    duration:
      durations.find((value) => value === input.duration) ?? durations[1],
    budget: budgets.find((value) => value === input.budget) ?? budgets[1],
    interests: selected
      ? interests.filter((value) => selected.includes(value))
      : ["Trekking", "Wildlife"],
  };
}

export function plannerPreferencesFromForm(data: FormData): PlannerPreferences {
  return normalizePlannerPreferences({
    q: String(data.get("destination") ?? ""),
    hub: String(data.get("hub") ?? ""),
    season: String(data.get("season") ?? ""),
    travelers: String(data.get("travelers") ?? ""),
    duration: String(data.get("duration") ?? ""),
    budget: String(data.get("budget") ?? ""),
    interests: data.getAll("interests").map(String).join(","),
  });
}

// Locations may describe several places; discovery currently accepts one
// canonical destination. Seed it only when the traveler has not chosen one.
export function journeyPlannerHref(
  destination: JourneyDestination,
  preferences: PlannerPreferences,
) {
  const query = new URLSearchParams({
    q: preferences.q || destination,
    hub: preferences.hub,
    season: preferences.season,
    travelers: String(preferences.travelers),
    duration: preferences.duration,
    budget: preferences.budget,
    interests: preferences.interests.join(","),
  });
  return `/?${query.toString()}#trip-finder`;
}

export function normalizeHomeSearch(input: SearchInput): HomeSearch {
  const value = (key: string) =>
    typeof input[key] === "string" ? input[key] : "";
  const count = Number(value("travelers"));
  return {
    q: value("q").trim().slice(0, 100),
    hub: hubs.find((hub) => hub === value("hub")) ?? hubs[0],
    season: seasons.find((season) => season === value("season")) ?? seasons[0],
    travelers:
      Number.isInteger(count) && count >= 1 && count <= 10000 ? count : 2,
  };
}

export function matchesDestination(
  destination: { name: string; region: string; description: string },
  query: string,
) {
  return `${destination.name} ${destination.region} ${destination.description}`
    .toLocaleLowerCase("en")
    .includes(query.toLocaleLowerCase("en"));
}

export function filterJourneyPreviews<
  T extends { region: string; days: number; category: string },
>(
  items: readonly T[],
  region: string,
  duration: string,
  cultural: boolean,
): T[] {
  return items.filter(
    (item) =>
      (region === "all" || item.region === region) &&
      (duration === "all" ||
        (duration === "short"
          ? item.days >= 1 && item.days <= 7
          : item.days >= 8 && item.days <= 14)) &&
      (!cultural ||
        item.category === "culture" ||
        item.category === "wildlife"),
  );
}

export function buildTripBrief(data: FormData) {
  const preferences = normalizeHomeSearch({
    q: String(data.get("destination") ?? ""),
    hub: String(data.get("hub") ?? ""),
    season: String(data.get("season") ?? ""),
    travelers: String(data.get("travelers") ?? ""),
  });
  const interests = data
    .getAll("interests")
    .map(String)
    .filter((item) =>
      [
        "Trekking",
        "Wildlife",
        "Monasteries",
        "Heritage",
        "Wellness",
        "Rivers",
      ].includes(item),
    );
  return [
    "GHUMNE · PERSONAL TRIP BRIEF",
    `Destination idea: ${preferences.q || "Open to ideas"}`,
    `Starting hub: ${preferences.hub}`,
    `Season preference: ${preferences.season}`,
    `Travelers: ${preferences.travelers}`,
    `Duration preference: ${durations.find((value) => value === data.get("duration")) ?? durations[1]}`,
    `Total group budget preference: ${budgets.find((value) => value === data.get("budget")) ?? budgets[1]}`,
    `Interests: ${interests.join(", ") || "Open to suggestions"}`,
    "",
    "This is your planning brief, not a quote, booking, reservation, or confirmed itinerary.",
    "Live agency matching and saving trips to an account are not available yet.",
  ].join("\n");
}

export function summarizeTripPreferences(data: FormData) {
  const preferences = normalizeHomeSearch({
    hub: String(data.get("hub") ?? ""),
    season: String(data.get("season") ?? ""),
  });
  const count = Number(data.get("travelers"));
  const group =
    Number.isInteger(count) && count >= 1 && count <= 10000
      ? `${count} ${count === 1 ? "traveler" : "travelers"}`
      : "Set your group size";
  const interests = data
    .getAll("interests")
    .map(String)
    .filter((value) =>
      [
        "Trekking",
        "Wildlife",
        "Monasteries",
        "Heritage",
        "Wellness",
        "Rivers",
      ].includes(value),
    );
  return [
    preferences.hub,
    group,
    String(data.get("duration") ?? "Choose your duration"),
    String(data.get("budget") ?? "Choose your group budget"),
    preferences.season,
    interests.join(", ") || "Open to suggestions",
  ].join(" · ");
}
