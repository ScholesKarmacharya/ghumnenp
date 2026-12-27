import { describe, expect, it, vi, afterEach } from "vitest";
import {
  demoPackage,
  demoRepository,
  DEMO_NOW,
} from "@/components/dev/marketplace-fixtures";
import { readMarketplaceView } from "@/components/packages/marketplace-view";
import {
  comparisonChoices,
  nextComparisonIds,
  resolvedComparison,
} from "@/features/search/comparison";
import {
  normalizePackageSearch,
  packageSearchHref,
} from "@/features/search/query";
import { filterDraft, filterSnapshotKey } from "@/features/search/filter-form";
import {
  clearComparisonDraft,
  rememberComparisonDraft,
  savedComparisonDraft,
} from "@/components/packages/comparison-draft";
import type {
  PackageCandidate,
  PublicPackageRepository,
} from "@/features/packages/contracts";

const parse = (input: Parameters<typeof normalizePackageSearch>[0] = {}) =>
  normalizePackageSearch(input, "2026-10-20");
const choice = (id: string) => ({
  id,
  title: `Synthetic ${id}`,
  agencyName: "Synthetic test provider",
});
const repository = (items: PackageCandidate[]): PublicPackageRepository => ({
  candidates: async () => ({
    status: "ready",
    complete: true,
    policy: { reconfirmationDays: 30 },
    items,
  }),
});

describe("comparison selection presentation", () => {
  it("keeps requested order, deduplicates and drops IDs without eligible public projections", () => {
    expect(
      resolvedComparison(
        ["gone", "two", "one", "two", "private"],
        [choice("one"), choice("two")],
      ).map(({ id }) => id),
    ).toEqual(["two", "one"]);
  });
  it("never fills slots with unrequested candidates", () => {
    expect(resolvedComparison([], [choice("one")])).toEqual([]);
  });
  it("enforces four resolved selections independently of caller input", () => {
    const ids = ["one", "two", "three", "four", "five"];
    expect(
      resolvedComparison(ids, ids.map(choice)).map(({ id }) => id),
    ).toEqual(ids.slice(0, 4));
  });
  it("rejects adding an unavailable ID", () =>
    expect(nextComparisonIds(["one"], "private", ["two"])).toEqual(["one"]));
  it("allows individual removal even when the item is no longer in the result page", () =>
    expect(nextComparisonIds(["one", "two"], "one", [])).toEqual(["two"]));
  it.each([0, 1, 2, 3])(
    "allows an eligible addition with %i slots occupied",
    (size) => {
      const ids = ["one", "two", "three"].slice(0, size);
      expect(nextComparisonIds(ids, "next", ["next"])).toEqual([
        ...ids,
        "next",
      ]);
    },
  );
  it("blocks the fifth item without overwriting the first four", () => {
    const ids = ["one", "two", "three", "four"];
    expect(nextComparisonIds(ids, "five", ["five"])).toEqual(ids);
  });
  it("removing one item preserves all canonical search preferences", () => {
    const search = parse({
      destination: "upper-mustang",
      travelers: "7",
      departure: "pokhara",
      minBudget: "0.01",
      maxBudget: "90000",
      minDays: "5",
      maxDays: "7",
      startsOn: "2026-11-01",
      interests: "trekking,heritage",
      sort: "price",
      season: "Autumn",
      page: "2",
      compare: "one,two",
    });
    const url = new URL(
      packageSearchHref(search, {
        compare: nextComparisonIds(search.compare, "one", []),
      }),
      "http://localhost",
    );
    expect(parse(Object.fromEntries(url.searchParams))).toEqual({
      ...search,
      compare: ["two"],
    });
  });
  it("sends only public shortlist text to client controls, without verification or internal eligibility", async () => {
    const { selected } = await readMarketplaceView(
      demoRepository(),
      parse({ compare: "demo-package-1", travelers: "4" }),
      DEMO_NOW,
    );
    expect(Object.keys(comparisonChoices(selected)[0]!)).toEqual([
      "id",
      "title",
      "agencyName",
    ]);
  });
});

describe("request-local comparison resolution through existing eligibility logic", () => {
  it("resolves cross-page selections from the same single snapshot as results", async () => {
    const source = repository([demoPackage(0), demoPackage(1)]);
    const candidates = vi.fn(source.candidates);
    const { result, selected } = await readMarketplaceView(
      { candidates },
      parse({
        destination: "rara",
        travelers: "4",
        compare: "demo-package-2,demo-package-1",
      }),
      DEMO_NOW,
    );
    expect(result).toMatchObject({ status: "ready", total: 0 });
    expect(selected.map(({ id }) => id)).toEqual([
      "demo-package-2",
      "demo-package-1",
    ]);
    expect(candidates).toHaveBeenCalledTimes(1);
  });
  it.each([
    [
      "inactive agency",
      (item: PackageCandidate) => ({
        ...item,
        eligibility: { ...item.eligibility, agencyActive: false },
      }),
    ],
    [
      "unapproved agency",
      (item: PackageCandidate) => ({
        ...item,
        eligibility: { ...item.eligibility, agencyApproved: false },
      }),
    ],
    [
      "unpublished package",
      (item: PackageCandidate) => ({
        ...item,
        eligibility: { ...item.eligibility, packageState: "draft" as const },
      }),
    ],
    [
      "expired subscription",
      (item: PackageCandidate) => ({
        ...item,
        eligibility: { ...item.eligibility, endsAt: DEMO_NOW },
      }),
    ],
    [
      "unapproved revision",
      (item: PackageCandidate) => ({
        ...item,
        eligibility: { ...item.eligibility, revisionApproved: false },
      }),
    ],
    [
      "group outside limits",
      (item: PackageCandidate) => ({ ...item, maxTravelers: 1 }),
    ],
    [
      "sold out dates",
      (item: PackageCandidate) => ({
        ...item,
        availability: item.availability.map((row) => ({
          ...row,
          status: "sold_out" as const,
        })),
      }),
    ],
  ] as const)(
    "excludes %s without projecting its private agency name",
    async (_, change) => {
      const item = change({
        ...demoPackage(0),
        agency: { ...demoPackage(0).agency, name: "PRIVATE CANARY" },
      });
      const view = await readMarketplaceView(
        repository([item, demoPackage(1)]),
        parse({
          travelers: "4",
          startsOn: "2026-11-01",
          compare: "demo-package-1,demo-package-2,unknown",
        }),
        DEMO_NOW,
      );
      expect(view.selected.map(({ id }) => id)).toEqual(["demo-package-2"]);
      expect(JSON.stringify(view)).not.toContain("PRIVATE CANARY");
    },
  );
  it("does not resolve selections after a repository failure", async () => {
    const candidates = vi.fn(async () => {
      throw Error("Private error canary");
    });
    const view = await readMarketplaceView(
      { candidates },
      parse({ compare: "one" }),
      DEMO_NOW,
    );
    expect(view).toMatchObject({ result: { status: "error" }, selected: [] });
    expect(JSON.stringify(view)).not.toContain("Private error canary");
    expect(candidates).toHaveBeenCalledTimes(1);
  });
  it("never reads inventory for an invalid query", async () => {
    const candidates = vi.fn(repository([]).candidates);
    expect(
      await readMarketplaceView(
        { candidates },
        parse({ travelers: "0", compare: "one" }),
        DEMO_NOW,
      ),
    ).toMatchObject({ result: { status: "invalid" }, selected: [] });
    expect(candidates).not.toHaveBeenCalled();
  });
  it.each(["unavailable", "incomplete", "invalid-policy"])(
    "keeps %s inventory closed",
    async (mode) => {
      const source: PublicPackageRepository =
        mode === "unavailable"
          ? {
              candidates: async () => ({
                status: "unavailable",
                message: "Not activated",
              }),
            }
          : {
              candidates: async () => ({
                status: "ready",
                complete: mode !== "incomplete",
                policy: {
                  reconfirmationDays: mode === "invalid-policy" ? 0 : 30,
                },
                items: [demoPackage()],
              }),
            };
      expect(
        await readMarketplaceView(
          source,
          parse({ compare: "demo-package-1" }),
          DEMO_NOW,
        ),
      ).toMatchObject({ result: { status: "unavailable" }, selected: [] });
    },
  );
});

describe("tab-memory comparison draft handoff", () => {
  afterEach(() => {
    for (const base of ["/packages", "/ui-preview/marketplace", "/third"])
      clearComparisonDraft(base);
  });
  function snapshot() {
    const search = parse({ destination: "mustang", travelers: "4" });
    return {
      key: filterSnapshotKey(search, {}),
      draft: {
        ...filterDraft(search),
        departure: "pokhara",
        interests: ["heritage"],
      },
      errors: {},
      filtersOpen: true,
    };
  }
  it("retains unsent fields and disclosure without changing canonical preferences", () => {
    const value = snapshot();
    rememberComparisonDraft("/packages", value);
    expect(savedComparisonDraft("/packages", value.key)).toEqual(value);
    expect(
      savedComparisonDraft("/packages", "different applied filters"),
    ).toBeUndefined();
  });
  it("copies mutable arrays and errors on both write and read", () => {
    const value = snapshot();
    rememberComparisonDraft("/packages", value);
    value.draft.interests.push("rivers");
    const first = savedComparisonDraft("/packages", value.key)!;
    first.draft.interests.push("wildlife");
    expect(
      savedComparisonDraft("/packages", value.key)?.draft.interests,
    ).toEqual(["heritage"]);
  });
  it("separates development/public drafts and supports explicit reset invalidation", () => {
    const value = snapshot();
    rememberComparisonDraft("/packages", value);
    expect(
      savedComparisonDraft("/ui-preview/marketplace", value.key),
    ).toBeUndefined();
    clearComparisonDraft("/packages");
    expect(savedComparisonDraft("/packages", value.key)).toBeUndefined();
  });
  it("bounds retained memory to two search scopes", () => {
    const value = snapshot();
    for (const base of ["/packages", "/ui-preview/marketplace", "/third"])
      rememberComparisonDraft(base, value);
    expect(savedComparisonDraft("/packages", value.key)).toBeUndefined();
    expect(savedComparisonDraft("/third", value.key)).toEqual(value);
  });
});
