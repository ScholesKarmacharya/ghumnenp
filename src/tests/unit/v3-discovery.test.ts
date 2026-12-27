import { describe, expect, it } from "vitest";
import {
  destinations,
  destinationSuggestions,
  discoveryDestination,
} from "@/features/discovery/destinations";
import { readRecentSearches } from "@/components/discovery/home-search";
import { normalizePackageSearch } from "@/features/search/query";

describe("V3 editorial search preserves canonical contracts", () => {
  it("has twelve distinct sourced destinations", () => {
    expect(new Set(destinations.map((d) => d.slug)).size).toBe(12);
    for (const d of destinations) {
      expect(d.source).toMatch(/^https:\/\/(trade\.)?ntb.gov.np\//);
      expect(normalizePackageSearch({ destination: d.query }).issues).toEqual(
        [],
      );
    }
  });
  it.each([
    ["Pokhra", "pokhara"],
    ["मुस्ताङ", "mustang"],
    ["Phewa Lake", "pokhara"],
    ["Katmandu", "kathmandu"],
  ])(
    "resolves %s without broadening destination validation",
    (input, expected) => {
      expect(discoveryDestination(input)).toBe(expected);
      expect(
        normalizePackageSearch({ destination: "Kathmandu & Bandipur" }).issues
          .length,
      ).toBeGreaterThan(0);
    },
  );
  it("suggests attractions and aliases without inventing inventory", () => {
    expect(discoveryDestination("__proto__")).toBe("__proto__");
    expect(discoveryDestination("constructor")).toBe("constructor");
    expect(destinationSuggestions("phewa")[0]?.slug).toBe("pokhara");
    expect(destinationSuggestions("मुस्ताङ")[0]?.slug).toBe("mustang");
    expect(destinationSuggestions("invented agency")).toEqual([]);
  });
  it("limits recent storage to canonical discovery URLs and thirty days", () => {
    const now = 1800000000000;
    const good = {
      destination: "mustang",
      href: "/packages?destination=mustang&travelers=2",
      time: now,
    };
    expect(readRecentSearches(JSON.stringify([good]), now)).toEqual([good]);
    for (const href of [
      "https://evil.test/",
      "/packages?destination=mustang&token=private",
      "/packages?destination=pokhara",
      "/auth/confirm?token_hash=x",
      "/packages?destination=mustang&travelers=two",
      "/packages?destination=mustang&travelers=2#private",
      "/packages?destination=mustang&startsOn=2035-02-30",
    ])
      expect(
        readRecentSearches(JSON.stringify([{ ...good, href }]), now),
      ).toEqual([]);
    expect(
      readRecentSearches(
        JSON.stringify([{ ...good, time: now - 31 * 86400000 }]),
        now,
      ),
    ).toEqual([]);
    expect(readRecentSearches("malformed")).toEqual([]);
  });
});
