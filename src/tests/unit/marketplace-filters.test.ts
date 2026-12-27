import { describe, expect, it } from "vitest";
import {
  normalizePackageSearch,
  searchParams,
  validatePackageSearch,
} from "@/features/search/query";
import {
  clearedPackageFilters,
  filterDraft,
  filterSnapshotKey,
  packagePlannerHandoff,
} from "@/features/search/filter-form";
import { normalizePlannerPreferences } from "@/features/home/planning";

const today = "2026-11-01";
const parse = (input: Parameters<typeof normalizePackageSearch>[0] = {}) =>
  normalizePackageSearch(input, today);

describe("marketplace frontend filter contracts", () => {
  it.each([
    ["trekking", ["trekking"]],
    [
      ["trekking", "heritage"],
      ["trekking", "heritage"],
    ],
    [
      ["trekking,heritage", "heritage", "wildlife"],
      ["trekking", "heritage", "wildlife"],
    ],
    [[], []],
    ["", []],
  ])("accepts scalar and native repeated interests: %j", (input, expected) => {
    const result = parse({ interests: input });
    expect(result.issues).toEqual([]);
    expect(result.interests).toEqual(expected);
    expect(parse(Object.fromEntries(searchParams(result)))).toEqual(result);
  });
  it("rejects unsupported repeated interests rather than broadening the search", () => {
    const result = validatePackageSearch(
      { interests: ["heritage", "invented"] },
      today,
    );
    expect(result.search.issues).not.toEqual([]);
    expect(result.fieldErrors.interests).toBeTruthy();
  });
  it.each(["destination", "travelers", "startsOn", "minBudget", "sort"])(
    "keeps duplicate %s scalar values invalid",
    (field) => {
      expect(
        validatePackageSearch({ [field]: ["1", "2"] }, today).fieldErrors[
          field
        ],
      ).toBeTruthy();
    },
  );
  it.each([
    ["destination", { destination: "Kathmandu & Bandipur" }],
    ["travelers", { travelers: "0" }],
    ["minBudget", { minBudget: "1.001" }],
    ["maxBudget", { minBudget: "100", maxBudget: "99" }],
    ["maxDays", { minDays: "8", maxDays: "7" }],
    ["startsOn", { startsOn: "2026-02-30" }],
    ["startsOn", { startsOn: "2026-10-31" }],
    ["startsOn", { availability: "confirmed" }],
    ["endsOn", { startsOn: "2026-11-03", endsOn: "2026-11-02" }],
  ] as const)("associates validation with %s", (field, input) => {
    const result = validatePackageSearch(input, today);
    expect(result.search.issues).toContain(result.fieldErrors[field]);
  });
  it("keeps exact NPR minor units and supported date/destination rules", () => {
    const result = validatePackageSearch(
      {
        destination: "Rara Lake",
        minBudget: "100.01",
        maxBudget: "200.02",
        startsOn: today,
        endsOn: today,
      },
      today,
    );
    expect(result.fieldErrors).toEqual({});
    expect(result.search).toMatchObject({
      destination: "rara",
      minBudget: 10001,
      maxBudget: 20002,
    });
  });
  it("clears the same filters while retaining applied group and comparison choices", () => {
    const search = parse({
      destination: "mustang",
      departure: "pokhara",
      travelers: "7",
      minBudget: "10.01",
      maxBudget: "100000",
      minDays: "3",
      maxDays: "14",
      startsOn: today,
      endsOn: "2026-11-05",
      season: "Autumn",
      interests: "heritage",
      type: "trek",
      availability: "confirmed",
      sort: "price",
      page: "2",
      compare: "demo-package-1,demo-package-2",
    });
    const cleared = clearedPackageFilters(search);
    expect(cleared).toEqual({
      ...parse(),
      travelers: 7,
      compare: ["demo-package-1", "demo-package-2"],
    });
    expect(clearedPackageFilters(cleared)).toEqual(cleared);
    expect(search.destination).toBe("mustang");
  });
  it("ignores comparison, pagination and valid aliases in draft identity", () => {
    const search = parse({ destination: "Upper Mustang", travelers: "4" });
    const key = filterSnapshotKey(search, {}, { destination: "Upper Mustang" });
    expect(
      filterSnapshotKey(
        { ...search, page: 2, compare: ["demo-package-1"] },
        {},
        { destination: "mustang" },
      ),
    ).toBe(key);
    expect(filterSnapshotKey({ ...search, departure: "pokhara" }, {})).not.toBe(
      key,
    );
    const invalid = validatePackageSearch({ travelers: "0" }, today);
    expect(
      filterSnapshotKey(invalid.search, invalid.fieldErrors, {
        travelers: "0",
      }),
    ).not.toBe(
      filterSnapshotKey(invalid.search, invalid.fieldErrors, {
        travelers: "-1",
      }),
    );
  });
  it("initializes valid filter values exactly and retains a correctable invalid group", () => {
    const search = parse({ minBudget: "100.01", travelers: "4" });
    expect(filterDraft(search)).toMatchObject({
      travelers: "4",
      minBudget: "100.01",
      maxBudget: "",
    });
    expect(
      filterDraft(parse({ travelers: "0" }), { travelers: "0" }).travelers,
    ).toBe("0");
    expect(filterDraft(parse(), { minDays: "invalid" }).minDays).toBe("");
    expect(
      filterDraft(
        parse({ departure: "Pokhara", destination: "Upper Mustang" }),
        { departure: "Pokhara", destination: "Upper Mustang" },
      ),
    ).toMatchObject({ departure: "pokhara", destination: "mustang" });
  });
  it.each(["Kathmandu", "Pokhara", "Biratnagar", "Custom route"])(
    "forwards the supported %s hub through existing planner parameters",
    (departure) => {
      const handoff = packagePlannerHandoff(
        parse({
          destination: "Upper Mustang",
          travelers: "7",
          departure,
          season: "Autumn",
        }),
      );
      const params = new URL(handoff.href, "http://localhost").searchParams;
      expect([...params.keys()].sort()).toEqual([
        "hub",
        "q",
        "season",
        "travelers",
      ]);
      expect(
        normalizePlannerPreferences(Object.fromEntries(params)),
      ).toMatchObject({
        q: "mustang",
        travelers: 7,
        hub: departure,
        season: "Autumn",
      });
      expect(handoff.unsupportedDeparture).toBe(false);
    },
  );
  it("does not invent planner fields or misrepresent unsupported preferences", () => {
    const handoff = packagePlannerHandoff(
      parse({
        destination: "rara",
        travelers: "4",
        departure: "Dharan",
        season: "unknown",
        startsOn: today,
        endsOn: "2026-11-05",
        minDays: "7",
        minBudget: "12345",
      }),
    );
    const params = new URL(handoff.href, "http://localhost").searchParams;
    expect(Object.fromEntries(params)).toEqual({ q: "rara", travelers: "4" });
    expect(handoff.unsupportedDeparture).toBe(true);
    expect(
      packagePlannerHandoff({
        ...parse(),
        destination: "../private",
        travelers: 0,
      }).href,
    ).toBe("/?#trip-finder");
  });
});
