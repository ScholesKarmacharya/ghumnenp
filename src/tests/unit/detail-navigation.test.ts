import { afterEach, describe, expect, it, vi } from "vitest";
import {
  demoPackage,
  demoRepository,
  DEMO_NOW,
} from "@/components/dev/marketplace-fixtures";
import { readPackageDetailView } from "@/components/packages/detail-view";
import {
  isDetailPath,
  isMarketplacePath,
} from "@/components/packages/marketplace-paths";
import {
  clearComparisonDraft,
  discardStaleComparisonDraft,
  rememberComparisonDraft,
  savedComparisonDraft,
} from "@/components/packages/comparison-draft";
import { normalizePackageSearch } from "@/features/search/query";
import { filterDraft, filterSnapshotKey } from "@/features/search/filter-form";
import type { PublicPackageRepository } from "@/features/packages/contracts";
import { detailScenarioRepository } from "../fixtures/detail-scenarios";

const parse = (input: Parameters<typeof normalizePackageSearch>[0] = {}) =>
  normalizePackageSearch(input, "2026-10-20");
const route = { agencySlug: "demo-agency-0", packageSlug: "demo-mustang-1" };
const base = "/ui-preview/marketplace";
afterEach(() => clearComparisonDraft(base));

describe("detail public projection and comparison eligibility", () => {
  it("shares one repository snapshot, preserves off-filter selections and exposes only public projections", async () => {
    const repository = demoRepository();
    const candidates = vi.spyOn(repository, "candidates");
    const view = await readPackageDetailView(
      repository,
      route,
      parse({
        travelers: "4",
        destination: "pokhara",
        departure: "pokhara",
        maxBudget: "100",
        compare: "unknown,demo-package-2,demo-package-1",
      }),
      DEMO_NOW,
    );
    expect(candidates).toHaveBeenCalledTimes(1);
    expect(view.item?.id).toBe("demo-package-1");
    expect(view.selected.map(({ id }) => id)).toEqual([
      "demo-package-2",
      "demo-package-1",
    ]);
    expect(view.related).toEqual([]);
    for (const item of [view.item, ...view.selected]) {
      expect(item).not.toHaveProperty("eligibility");
      expect(item).not.toHaveProperty("priceRules");
    }
  });
  it("requires the agency and package slugs to identify the same candidate", async () => {
    expect(
      (
        await readPackageDetailView(
          demoRepository(),
          { ...route, agencySlug: "demo-agency-1" },
          parse(),
          DEMO_NOW,
        )
      ).item,
    ).toBeNull();
  });
  it.each([
    "detail-draft",
    "detail-paused",
    "detail-archived",
    "detail-inactive-agency",
    "detail-expired-subscription",
    "detail-unapproved",
    "detail-strict-policy",
  ] as const)("fails closed for %s", async (scenario) => {
    expect(
      await readPackageDetailView(
        detailScenarioRepository(scenario),
        route,
        parse(),
        DEMO_NOW,
      ),
    ).toEqual({ item: null, selected: [], related: [] });
  });
  it("honors a repository's extended effective policy", async () => {
    const repository = detailScenarioRepository("detail-extended-policy");
    const source = await repository.candidates();
    expect(source.status).toBe("ready");
    if (source.status !== "ready") throw new Error("Missing isolated fixture");
    expect(source.policy.reconfirmationDays).toBe(60);
    expect(source.items[0]?.reconfirmedAt).toBe("2026-09-01T12:00:00.000Z");
    expect(
      (
        await readPackageDetailView(
          {
            candidates: async () => ({
              ...source,
              policy: { reconfirmationDays: 30 },
            }),
          },
          route,
          parse(),
          DEMO_NOW,
        )
      ).item,
    ).toBeNull();
    expect(
      (await readPackageDetailView(repository, route, parse(), DEMO_NOW)).item
        ?.id,
    ).toBe("demo-package-1");
  });
  it("excludes unpublished, unavailable and group-ineligible saved selections", async () => {
    const items = [
      demoPackage(),
      demoPackage(1),
      demoPackage(2),
      demoPackage(3),
    ];
    items[1]!.eligibility.packageState = "draft";
    items[2]!.maxTravelers = 1;
    items[3]!.availability = items[3]!.availability.map((entry) => ({
      ...entry,
      status: "sold_out",
    }));
    const repository: PublicPackageRepository = {
      candidates: async () => ({
        status: "ready",
        complete: true,
        policy: { reconfirmationDays: 30 },
        items,
      }),
    };
    const view = await readPackageDetailView(
      repository,
      route,
      parse({
        travelers: "4",
        startsOn: "2026-11-01",
        availability: "confirmed",
        compare: items.map(({ id }) => id).join(","),
      }),
      DEMO_NOW,
    );
    expect(view.item?.id).toBe("demo-package-1");
    expect(view.selected.map(({ id }) => id)).toEqual(["demo-package-1"]);
  });
  it("does not read inventory for invalid preferences", async () => {
    const repository = demoRepository();
    const read = vi.spyOn(repository, "candidates");
    expect(
      (
        await readPackageDetailView(
          repository,
          route,
          parse({ travelers: "0" }),
          DEMO_NOW,
        )
      ).item,
    ).toBeNull();
    expect(read).not.toHaveBeenCalled();
  });
  it.each(["error", "unavailable", "incomplete"])(
    "fails closed for %s sources",
    async (scenario) => {
      const repository: PublicPackageRepository = {
        candidates: async () => {
          if (scenario === "error")
            throw Error("Private failure must not escape");
          if (scenario === "unavailable")
            return { status: "unavailable", message: "Unavailable" };
          return {
            status: "ready",
            complete: false,
            policy: { reconfirmationDays: 30 },
            items: [demoPackage()],
          };
        },
      };
      expect(
        await readPackageDetailView(repository, route, parse(), DEMO_NOW),
      ).toEqual({ item: null, selected: [], related: [] });
    },
  );
});

describe("marketplace draft lifecycle", () => {
  it("keeps unsent values across compare/page changes but permanently invalidates a changed applied search", () => {
    const search = parse({ destination: "mustang", travelers: "4" });
    const key = filterSnapshotKey(search, {});
    rememberComparisonDraft(base, {
      key,
      draft: {
        ...filterDraft(search),
        maxBudget: "90000",
        interests: ["wildlife"],
      },
      errors: {},
      filtersOpen: true,
    });
    const same = filterSnapshotKey(
      { ...search, compare: ["demo-package-1"], page: 2 },
      {},
    );
    discardStaleComparisonDraft(base, same);
    expect(savedComparisonDraft(base, same)).toMatchObject({
      filtersOpen: true,
      draft: { maxBudget: "90000", interests: ["wildlife"] },
    });
    discardStaleComparisonDraft(
      base,
      filterSnapshotKey({ ...search, travelers: 7 }, {}),
    );
    expect(savedComparisonDraft(base, key)).toBeUndefined();
  });
  it.each([
    ["/packages", false, true],
    ["/packages/compare", false, true],
    ["/agencies/nepal-travel/packages/nepal-journey", false, true],
    [base, true, true],
    [`${base}/compare`, true, true],
    [`${base}/demo-agency-0/demo-mustang-1`, true, true],
    ["/", false, false],
    ["/packages/extra", false, false],
    ["/packages/compare/extra", false, false],
    ["/agencies/UPPER/packages/slug", false, false],
    ["/agencies/a/packages/%2F", false, false],
    [base, false, false],
    ["/packages", true, false],
    [`${base}/agency/package/extra`, true, false],
  ])(
    "recognizes only the current marketplace scope: %s",
    (path, demo, expected) =>
      expect(isMarketplacePath(path, demo)).toBe(expected),
  );
  it("does not mistake search or comparison for a detail route", () => {
    expect(isDetailPath(base, true)).toBe(false);
    expect(isDetailPath(`${base}/compare`, true)).toBe(false);
  });
});
