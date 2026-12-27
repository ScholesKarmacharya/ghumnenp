import { describe, expect, it } from "vitest";
import { appliedFilters, placeLabel } from "@/features/search/applied-filters";
import {
  normalizePackageSearch,
  packageSearchHref,
  validatePackageSearch,
} from "@/features/search/query";

const today = "2026-10-20";
const full = normalizePackageSearch(
  {
    destination: "upper-mustang",
    departure: "pokhara",
    travelers: "7",
    minBudget: "10000.01",
    maxBudget: "90000.99",
    minDays: "5",
    maxDays: "7",
    startsOn: "2026-11-01",
    endsOn: "2026-11-07",
    season: "Autumn",
    interests: ["trekking", "heritage"],
    type: "overland",
    availability: "confirmed",
    sort: "price",
    page: "2",
    compare: "demo-package-1,demo-package-2",
  },
  today,
);

describe("applied marketplace filter presentation", () => {
  it("uses canonical names, exact minor-unit amounts and explicit preference labels", () => {
    const chips = appliedFilters(full);
    expect(chips.find((chip) => chip.id === "destination")?.label).toBe(
      "Mustang",
    );
    expect(chips.find((chip) => chip.id === "budget")?.label).toMatch(
      /10,000\.01.*90,000\.99/,
    );
    expect(chips.find((chip) => chip.id === "season")?.label).toBe(
      "Autumn preference",
    );
    expect(chips.find((chip) => chip.id === "availability")?.label).toBe(
      "Agency-reported availability",
    );
  });
  it.each(appliedFilters(full).map((chip) => [chip.id, chip] as const))(
    "removing %s preserves canonical sorting, group and comparison and resets pagination",
    (_, chip) => {
      const href = packageSearchHref(full, { ...chip.patch, page: 1 });
      const query = new URL(href, "http://localhost").searchParams;
      const result = validatePackageSearch(Object.fromEntries(query), today);
      expect(result.fieldErrors).toEqual({});
      expect(result.search.sort).toBe("price");
      expect(result.search.travelers).toBe(7);
      expect(result.search.compare).toEqual(full.compare);
      expect(result.search.page).toBe(1);
      expect(
        appliedFilters(result.search).some((value) => value.id === chip.id),
      ).toBe(false);
      for (const key of Object.keys(full) as (keyof typeof full)[])
        if (!(key in chip.patch) && !["page", "issues"].includes(key))
          expect(result.search[key]).toEqual(full[key]);
    },
  );
  it("removes only the requested interest", () => {
    expect(
      appliedFilters(full).find((chip) => chip.id === "interest-trekking")
        ?.patch,
    ).toEqual({ interests: ["heritage"] });
  });
  it("removes dependent date-based availability together with dates", () => {
    expect(
      appliedFilters(full).find((chip) => chip.id === "dates"),
    ).toMatchObject({
      patch: { startsOn: "", endsOn: "", availability: "any" },
      removalLabel: "Remove travel dates and date-based availability filter",
    });
  });
  it("does not treat sorting, group size or comparison as removable filters", () => {
    expect(
      appliedFilters(
        normalizePackageSearch(
          {
            travelers: "7",
            sort: "duration",
            compare: "demo-package-1",
            page: "2",
          },
          today,
        ),
      ),
    ).toEqual([]);
  });
  it("leaves invalid input to the existing validation state", () => {
    expect(
      appliedFilters(
        normalizePackageSearch({ destination: "Mugu, Karnali" }, today),
      ),
    ).toEqual([]);
  });
  it.each([
    [{ minBudget: "0" }, "At least NPR 0"],
    [{ maxBudget: "0.01" }, "Up to NPR 0.01"],
    [{ minDays: "7", maxDays: "7" }, "7–7 days"],
    [{ minDays: "7" }, "7+ days"],
    [{ maxDays: "7" }, "Up to 7 days"],
  ])("labels one-sided and exact boundaries: %j", (input, label) => {
    expect(
      appliedFilters(normalizePackageSearch(input, today))[0]?.label,
    ).toContain(label);
  });
  it("presents place identifiers without altering them", () => {
    expect(placeLabel("kathmandu-valley")).toBe("Kathmandu Valley");
    expect(full.destination).toBe("mustang");
  });
});
