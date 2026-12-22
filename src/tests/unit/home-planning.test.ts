import { describe, expect, it } from "vitest";
import {
  buildTripBrief,
  filterJourneyPreviews,
  matchesDestination,
  normalizeHomeSearch,
  summarizeTripPreferences,
  journeyPlannerHref,
  normalizePlannerPreferences,
  plannerPreferencesFromForm,
} from "@/features/home/planning";
import { journeyPreviews } from "@/features/home/content";
import {
  normalizePackageSearch,
  tripBriefSearchHref,
} from "@/features/search/query";

describe("homepage preview search and planning boundaries", () => {
  it("normalizes public query preferences without trusting unknown selections", () => {
    expect(
      normalizeHomeSearch({
        q: "  Pokhara  ",
        hub: "Pokhara",
        season: "Winter",
        travelers: "4",
      }),
    ).toEqual({ q: "Pokhara", hub: "Pokhara", season: "Winter", travelers: 4 });
    expect(
      normalizeHomeSearch({
        q: ["Mustang", "Rara"],
        hub: "unknown",
        season: "unknown",
        travelers: "2.5",
      }),
    ).toEqual({ q: "", hub: "Kathmandu", season: "Spring", travelers: 2 });
  });
  it.each(["0", "-1", "10001", "Infinity", "NaN"])(
    "rejects unsupported traveler input %s",
    (travelers) => {
      expect(normalizeHomeSearch({ travelers }).travelers).toBe(2);
    },
  );
  it("bounds query length and accepts the platform traveler boundary", () => {
    expect(
      normalizeHomeSearch({ q: "x".repeat(200), travelers: "10000" }).q,
    ).toHaveLength(100);
    expect(normalizeHomeSearch({ travelers: "10000" }).travelers).toBe(10000);
  });
  it("matches only the editorial destination fields, case-insensitively", () => {
    const destination = {
      name: "Pokhara Valley",
      region: "Lakeside",
      description: "Quiet mountain views",
    };
    expect(matchesDestination(destination, "POKHARA")).toBe(true);
    expect(matchesDestination(destination, "lakeside")).toBe(true);
    expect(matchesDestination(destination, "guaranteed price")).toBe(false);
  });
  it("combines filters without changing or inventing preview inventory", () => {
    const items = [
      { region: "mustang", days: 10, category: "culture" },
      { region: "annapurna", days: 12, category: "trek" },
      { region: "terai", days: 4, category: "wildlife" },
    ];
    expect(filterJourneyPreviews(items, "all", "short", false)).toEqual([
      items[2],
    ]);
    expect(filterJourneyPreviews(items, "mustang", "long", true)).toEqual([
      items[0],
    ]);
    expect(filterJourneyPreviews(items, "annapurna", "short", false)).toEqual(
      [],
    );
    expect(items).toHaveLength(3);
  });
  it.each([
    [0, false, false],
    [1, true, false],
    [6, true, false],
    [7, true, false],
    [8, false, true],
    [14, false, true],
    [15, false, false],
  ])(
    "places a %i-day idea in the correct duration band",
    (days, short, long) => {
      const items = [{ region: "west", days, category: "trek" }];
      expect(
        filterJourneyPreviews(items, "all", "short", false).length === 1,
      ).toBe(short);
      expect(
        filterJourneyPreviews(items, "all", "long", false).length === 1,
      ).toBe(long);
    },
  );
  it("covers Western Nepal and heritage using the actual itinerary metadata", () => {
    expect(
      filterJourneyPreviews(journeyPreviews, "west", "long", false).map(
        (item) => item.id,
      ),
    ).toEqual(["rara"]);
    expect(
      filterJourneyPreviews(journeyPreviews, "heritage", "short", true).map(
        (item) => item.id,
      ),
    ).toEqual(["heritage"]);
    expect(
      filterJourneyPreviews(journeyPreviews, "west", "short", false),
    ).toEqual([]);
    expect(
      filterJourneyPreviews(journeyPreviews, "west", "long", true),
    ).toEqual([]);
  });
  it.each([
    ["Mugu, Karnali", "rara"],
    ["Kathmandu & Bandipur", "bandipur"],
  ])(
    "hands %s to discovery through canonical %s without loosening validation",
    (place, canonical) => {
      const item = journeyPreviews.find((item) => item.place === place)!;
      const href = journeyPlannerHref(
        item.planningDestination,
        normalizePlannerPreferences({}),
      );
      const query = Object.fromEntries(
        new URL(href, "http://localhost").searchParams,
      );
      const preferences = normalizePlannerPreferences(query);
      expect(preferences.q).toBe(canonical);
      const data = new FormData();
      data.set("destination", preferences.q);
      data.set("hub", preferences.hub);
      data.set("season", preferences.season);
      data.set("travelers", String(preferences.travelers));
      data.set("duration", preferences.duration);
      data.set("budget", preferences.budget);
      const discovery = new URL(tripBriefSearchHref(data), "http://localhost");
      const search = normalizePackageSearch(
        Object.fromEntries(discovery.searchParams),
      );
      expect(search.destination).toBe(canonical);
      expect(search.issues).toEqual([]);
      expect(normalizePackageSearch({ destination: place }).issues).not.toEqual(
        [],
      );
    },
  );
  it("provides a valid canonical destination for every editorial itinerary", () => {
    expect(journeyPreviews.map((item) => item.planningDestination)).toEqual([
      "mustang",
      "annapurna",
      "chitwan",
      "rara",
      "bandipur",
      "everest",
    ]);
    for (const item of journeyPreviews)
      expect(
        normalizePackageSearch({ destination: item.planningDestination })
          .issues,
      ).toEqual([]);
  });
  it("round trips explicit form choices including no interests without an itinerary overwriting them", () => {
    const data = new FormData();
    for (const [name, value] of Object.entries({
      destination: "Pokhara",
      hub: "Biratnagar",
      season: "Winter",
      travelers: "7",
      duration: "15+ days",
      budget: "NPR 200,000+",
    }))
      data.set(name, value);
    const preferences = plannerPreferencesFromForm(data);
    const href = journeyPlannerHref("rara", preferences);
    const restored = normalizePlannerPreferences(
      Object.fromEntries(new URL(href, "http://localhost").searchParams),
    );
    expect(restored).toEqual({
      q: "Pokhara",
      hub: "Biratnagar",
      season: "Winter",
      travelers: 7,
      duration: "15+ days",
      budget: "NPR 200,000+",
      interests: [],
    });
    data.append("interests", "Heritage");
    data.append("interests", "unsupported");
    expect(plannerPreferencesFromForm(data).interests).toEqual(["Heritage"]);
    const discovery = normalizePackageSearch(
      Object.fromEntries(
        new URL(tripBriefSearchHref(data), "http://localhost").searchParams,
      ),
    );
    expect(discovery.issues).toEqual([]);
    expect(discovery.minDays).toBe(15);
    expect(discovery.maxDays).toBeNull();
    expect(discovery.minBudget).toBe(20000000);
    expect(discovery.maxBudget).toBeNull();
  });
  it("validates planner selections and distinguishes absent from explicitly empty interests", () => {
    expect(
      normalizePlannerPreferences({
        duration: "anything",
        budget: "free",
        interests: "notHeritage,Wellness,Wellness",
      }),
    ).toMatchObject({
      duration: "6–9 days",
      budget: "NPR 50,000–100,000",
      interests: ["Wellness"],
    });
    expect(normalizePlannerPreferences({ interests: "" }).interests).toEqual(
      [],
    );
    expect(
      normalizePlannerPreferences({ interests: ["Heritage", "Rivers"] })
        .interests,
    ).toEqual(["Trekking", "Wildlife"]);
  });
  it("creates a downloadable preference brief, never a quote or claimed match", () => {
    const data = new FormData();
    for (const [key, value] of Object.entries({
      destination: "Mustang",
      hub: "Pokhara",
      season: "Autumn",
      travelers: "4",
      duration: "10–14 days",
      budget: "NPR 100,000–200,000",
    }))
      data.set(key, value);
    data.append("interests", "Heritage");
    data.append("interests", "invented interest");
    const brief = buildTripBrief(data);
    expect(brief).toContain("Starting hub: Pokhara");
    expect(brief).toContain("Travelers: 4");
    expect(brief).toContain(
      "Total group budget preference: NPR 100,000–200,000",
    );
    expect(brief).toContain("Interests: Heritage");
    expect(brief).not.toContain("invented interest");
    expect(brief).toContain(
      "not a quote, booking, reservation, or confirmed itinerary",
    );
    expect(brief).toContain(
      "Live agency matching and saving trips to an account are not available yet",
    );
  });
  it("summarizes selected group preferences without replacing invalid group input", () => {
    const data = new FormData();
    data.set("hub", "Pokhara");
    data.set("season", "Autumn");
    data.set("travelers", "1");
    data.set("duration", "10–14 days");
    data.set("budget", "NPR 100,000–200,000");
    data.append("interests", "Heritage");
    data.append("interests", "unsupported");
    expect(summarizeTripPreferences(data)).toBe(
      "Pokhara · 1 traveler · 10–14 days · NPR 100,000–200,000 · Autumn · Heritage",
    );
    data.set("travelers", "0");
    expect(summarizeTripPreferences(data)).toContain("Set your group size");
    data.set("travelers", "1.5");
    expect(summarizeTripPreferences(data)).toContain("Set your group size");
    data.set("travelers", "10000");
    expect(summarizeTripPreferences(data)).toContain("10000 travelers");
  });
});
