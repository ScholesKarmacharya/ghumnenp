import { describe, expect, it } from "vitest";
import { demoPackage } from "@/components/dev/marketplace-fixtures";
import {
  detailAlternatives,
  detailContent,
  requestedTripDates,
} from "@/components/packages/detail-presentation";
import { publicPackage } from "@/features/search/service";
import { detailHref } from "@/features/packages/paths";
import {
  normalizePackageSearch,
  packageSearchHref,
} from "@/features/search/query";

const now = "2026-10-20T12:00:00.000Z";
const search = normalizePackageSearch({}, "2026-10-20");
const item = publicPackage(demoPackage(), search, now)!;

describe("package detail presentation", () => {
  it("uses explicit missing-content states without inventing package facts", () => {
    expect(
      detailContent({
        ...item,
        title: " ",
        description: "\n",
        agency: { ...item.agency, name: " " },
        destinations: [],
        origins: [],
        cancellationTerms: "\t",
        inclusions: [" ", "\n"],
        exclusions: [],
      }),
    ).toEqual({
      title: "Package title not provided",
      agency: "Agency name not provided",
      description: "A description has not been provided.",
      destinations: "Destinations not specified",
      origins: "Not specified",
      inclusions: [],
      exclusions: [],
      cancellationTerms:
        "Cancellation terms have not been specified. Ask the agency before making arrangements.",
    });
  });
  it("preserves long factual descriptions and trims blank list entries", () => {
    const description = `First paragraph.\n\n${"A".repeat(2000)}\n\nFinal paragraph.`;
    const content = detailContent({
      ...item,
      description,
      inclusions: [" ", " Transport ", "Accommodation"],
      exclusions: ["\t", " Personal expenses "],
    });
    expect(content.description).toBe(description);
    expect(content.inclusions).toEqual(["Transport", "Accommodation"]);
    expect(content.exclusions).toEqual(["Personal expenses"]);
    expect(item.inclusions).not.toEqual(content.inclusions);
  });
  it("uses readable departure labels and preserves route order", () => {
    expect(
      detailContent({
        ...item,
        origins: ["kathmandu", "nepalgunj", "new-delhi", " "],
      }),
    ).toMatchObject({
      origins: "Kathmandu, Nepalgunj, New Delhi",
      destinations: "Pokhara → Mustang",
    });
  });
  it("omits self-only related results and retains at most three alternatives in eligible order", () => {
    expect(detailAlternatives(item.id, [item])).toEqual([]);
    const other = Array.from({ length: 4 }, (_, i) => ({
      ...item,
      id: `other-${i}`,
    }));
    expect(
      detailAlternatives(item.id, [other[0]!, item, ...other.slice(1)]),
    ).toEqual(other.slice(0, 3));
  });
  it("formats requested dates without timezone drift or manufacturing an end date", () => {
    expect(
      requestedTripDates({ startsOn: "2026-11-01", endsOn: "2026-11-05" }),
    ).toEqual({
      startsOn: "2026-11-01",
      startLabel: "1 Nov 2026",
      endsOn: "2026-11-05",
      endLabel: "5 Nov 2026",
    });
    expect(
      requestedTripDates({ startsOn: "2028-02-29", endsOn: "" }),
    ).toMatchObject({ startLabel: "29 Feb 2028", endsOn: "", endLabel: "" });
  });
  it.each([
    { startsOn: "", endsOn: "" },
    { startsOn: "", endsOn: "2026-11-01" },
    { startsOn: "2026-02-30", endsOn: "" },
    { startsOn: "2026-11-05", endsOn: "2026-11-01" },
    { startsOn: "2026-11-01", endsOn: "not-a-date" },
  ])("does not display invalid date context: %o", (input) =>
    expect(requestedTripDates(input)).toBeNull(),
  );
  it.each([false, true])(
    "retains applied preferences and comparison IDs through canonical links (demo=%s)",
    (demo) => {
      const applied = normalizePackageSearch(
        {
          destination: "upper-mustang",
          departure: "kathmandu",
          travelers: "4",
          startsOn: "2026-11-01",
          endsOn: "2026-11-05",
          season: "Autumn",
          interests: ["trekking", "heritage"],
          type: "overland",
          minBudget: "10000.01",
          maxBudget: "90000.99",
          minDays: "5",
          maxDays: "7",
          sort: "price",
          page: "2",
          compare: "demo-package-1,demo-package-2",
        },
        "2026-10-20",
      );
      const href = new URL(detailHref(item, applied, demo), "http://localhost");
      const back = new URL(
        packageSearchHref(
          applied,
          {},
          demo ? "/ui-preview/marketplace" : "/packages",
        ),
        "http://localhost",
      );
      expect(href.pathname).toBe(
        demo
          ? "/ui-preview/marketplace/demo-agency-0/demo-mustang-1"
          : "/agencies/demo-agency-0/packages/demo-mustang-1",
      );
      expect(
        normalizePackageSearch(
          Object.fromEntries(href.searchParams),
          "2026-10-20",
        ),
      ).toEqual(applied);
      expect(back.search).toBe(href.search);
    },
  );
});
