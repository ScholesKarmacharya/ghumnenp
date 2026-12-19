import { describe, expect, it } from "vitest";

import { parseRecentTrips } from "@/components/home/recently-viewed";

const entry = (overrides: Record<string, unknown> = {}) => ({
  id: "demo-package-1",
  title: "Trip One",
  agency: "Agency One",
  destinations: "Pokhara → Mustang",
  days: 5,
  nights: 4,
  href: "/packages/one",
  viewedAt: 1000,
  ...overrides,
});

describe("parseRecentTrips", () => {
  it("returns empty for missing or malformed storage", () => {
    expect(parseRecentTrips(null)).toEqual([]);
    expect(parseRecentTrips("nope")).toEqual([]);
    expect(parseRecentTrips("{}")).toEqual([]);
  });

  it("drops malformed entries, dedupes by id keeping the first, sorts newest first and caps at six", () => {
    const raw = JSON.stringify([
      entry({ id: "a", viewedAt: 100 }),
      entry({ id: "b", viewedAt: 300 }),
      entry({ id: "a", viewedAt: 999 }),
      entry({ id: "bad-days", days: "5" }),
      entry({ id: "bad-href", href: "https://evil.test/x" }),
      entry({ id: "c", viewedAt: 200 }),
      entry({ id: "d", viewedAt: 400 }),
      entry({ id: "e", viewedAt: 500 }),
      entry({ id: "f", viewedAt: 600 }),
      entry({ id: "g", viewedAt: 700 }),
    ]);
    const parsed = parseRecentTrips(raw);
    expect(parsed.map((trip) => trip.id)).toEqual([
      "g",
      "f",
      "e",
      "d",
      "b",
      "c",
    ]);
    expect(parsed[0]?.title).toBe("Trip One");
  });
});
