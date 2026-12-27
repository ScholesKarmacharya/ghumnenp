import { describe, it, expect } from "vitest";
import {
  demoPackage,
  demoRepository,
  DEMO_NOW,
} from "@/components/dev/marketplace-fixtures";
import {
  normalizePackageSearch,
  searchParams,
  moneyFromNpr,
  moneyToNpr,
  tripBriefSearchHref,
  nepalToday,
} from "@/features/search/query";
import {
  quoteGroup,
  formatNpr,
  MAX_MONEY_MINOR,
} from "@/features/pricing/group-quote";
import {
  searchPackages,
  publicPackage,
  isPubliclyEligible,
  comparisonPackages,
} from "@/features/search/service";
import { checkAvailability } from "@/features/availability/check";
import { inquiryRequestSchema } from "@/features/inquiries/contract";
import {
  catalogPackageSchema,
  readReviewedQuote,
} from "@/features/packages/supabase-contracts";
import type {
  PackageCandidate,
  PublicPackageRepository,
  Fee,
} from "@/features/packages/contracts";

const query = (input: Record<string, string | string[] | undefined> = {}) =>
  normalizePackageSearch(input, "2026-10-20");
const repo = (items: PackageCandidate[]): PublicPackageRepository => ({
  async candidates() {
    return {
      status: "ready",
      complete: true,
      items,
      policy: { reconfirmationDays: 30 },
    };
  },
});
describe("marketplace query contract", () => {
  it("treats object-prototype names as ordinary query text rather than inherited alias values", () => {
    expect(query({ destination: "constructor" }).destination).toBe(
      "constructor",
    );
    expect(query({ destination: "__proto__" }).destination).toBe("__proto__");
    expect(query({ destination: "__proto__" }).issues.length).toBeGreaterThan(
      0,
    );
  });
  it("normalizes aliases and preserves all supported filters in a shareable URL", () => {
    const search = query({
      destination: " Upper Mustang ",
      departure: "Kathmandu",
      travelers: "4",
      minBudget: "100.01",
      maxBudget: "50000",
      minDays: "3",
      maxDays: "7",
      startsOn: "2026-11-01",
      endsOn: "2026-11-05",
      interests: "heritage,trekking",
      type: "overland",
      availability: "confirmed",
      sort: "price",
      page: "2",
      compare: "demo-package-1,demo-package-2",
      season: "Autumn",
    });
    expect(search.issues).toEqual([]);
    expect(search.destination).toBe("mustang");
    expect(search.minBudget).toBe(10001);
    expect(query(Object.fromEntries(searchParams(search)))).toEqual(search);
  });
  it.each([
    { travelers: "0" },
    { travelers: "1.5" },
    { travelers: "10001" },
    { travelers: ["1", "4"] },
    { startsOn: "2026-02-30" },
    { startsOn: "2026-01-01" },
    { endsOn: "2026-11-01" },
    { startsOn: "2026-11-02", endsOn: "2026-11-01" },
    { minBudget: "1.001" },
    { minBudget: "-1" },
    { minBudget: "100", maxBudget: "99" },
    { minDays: "8", maxDays: "7" },
    { interests: "invented" },
    { sort: "paid-first" },
    { type: "unsupported" },
    { availability: "confirmed" },
  ])(
    "blocks invalid search rather than silently broadening it: %j",
    async (input) => {
      const result = await searchPackages(
        demoRepository(),
        query(input),
        DEMO_NOW,
      );
      expect(result.status).toBe("invalid");
    },
  );
  it("uses Nepal calendar dates at the UTC day boundary", () => {
    expect(nepalToday(new Date("2026-10-19T18:30:00Z"))).toBe("2026-10-20");
    const item = demoPackage();
    item.priceRules[0]!.travelUntil = "2026-10-20";
    expect(isPubliclyEligible(item, "2026-10-20T18:30:00.000Z")).toBe(false);
  });
  it("converts exact NPR minor units without floating-point rounding", () => {
    expect(moneyFromNpr("0.01")).toBe(1);
    expect(moneyToNpr(10001)).toBe("100.01");
    expect(moneyFromNpr("90000000000000.00")).toBe(MAX_MONEY_MINOR);
    expect(moneyFromNpr("90000000000000.01")).toBeNull();
    expect(formatNpr(10001)).toContain("100.01");
  });
  it("passes a local planning brief into genuine search parameters", () => {
    const data = new FormData();
    Object.entries({
      destination: "Mustang",
      hub: "Pokhara",
      travelers: "4",
      budget: "NPR 50,000–100,000",
      duration: "6–9 days",
      season: "Autumn",
    }).forEach(([key, value]) => data.set(key, value));
    data.append("interests", "Heritage");
    const url = new URL(tripBriefSearchHref(data), "https://example.test");
    expect(url.pathname).toBe("/packages");
    expect(url.searchParams.get("travelers")).toBe("4");
    expect(url.searchParams.get("maxBudget")).toBe("100000.00");
    expect(url.searchParams.get("interests")).toBe("heritage");
  });
});
describe("pure V1 group pricing reference arithmetic (not live SQL verification)", () => {
  it("handles the supported 10,000-traveler boundary exactly when the package tier permits it", () => {
    const item = demoPackage();
    item.maxTravelers = 10000;
    item.priceRules[0]!.maxTravelers = 10000;
    item.priceRules[0]!.baseMinor = 1;
    item.priceRules[0]!.fees = [];
    expect(quoteGroup(item, 10000, "", DEMO_NOW)).toMatchObject({
      complete: true,
      totalMinor: 10000,
    });
  });
  it("adds a mandatory group charge to a real group-sized per-person calculation", () => {
    expect(quoteGroup(demoPackage(), 4, "", DEMO_NOW)).toMatchObject({
      complete: true,
      totalMinor: 4060000,
      basis: "per_person",
    });
  });
  it("keeps fixed group prices fixed", () => {
    expect(quoteGroup(demoPackage(1), 4, "", DEMO_NOW)).toMatchObject({
      complete: true,
      totalMinor: 1160000,
      basis: "per_group",
    });
  });
  it("applies discounted traveler tiers at both boundaries without stacking", () => {
    const item = demoPackage(),
      base = item.priceRules[0]!;
    item.priceRules = [
      { ...base, minTravelers: 1, maxTravelers: 3, baseMinor: 1000000 },
      {
        ...base,
        id: "discounted-tier",
        minTravelers: 4,
        maxTravelers: 8,
        baseMinor: 800000,
      },
    ];
    expect(quoteGroup(item, 3, "", DEMO_NOW)).toMatchObject({
      totalMinor: 3060000,
    });
    expect(quoteGroup(item, 4, "", DEMO_NOW)).toMatchObject({
      totalMinor: 3260000,
    });
    expect(quoteGroup(item, 8, "", DEMO_NOW)).toMatchObject({
      totalMinor: 6460000,
    });
    expect(quoteGroup(item, 9, "", DEMO_NOW).complete).toBe(false);
  });
  it("uses person/day and group/night quantities and ignores optional/included charges", () => {
    const item = demoPackage();
    item.priceRules[0]!.fees = [
      {
        label: "daily",
        classification: "mandatory",
        amountMinor: 100,
        unit: "person",
        frequency: "day",
      },
      {
        label: "nights",
        classification: "mandatory",
        amountMinor: 200,
        unit: "group",
        frequency: "night",
      },
      {
        label: "optional",
        classification: "optional",
        amountMinor: 90000,
        unit: "group",
        frequency: "trip",
      },
      {
        label: "included",
        classification: "included",
        amountMinor: 90000,
        unit: "person",
        frequency: "trip",
      },
    ];
    expect(quoteGroup(item, 4, "", DEMO_NOW)).toMatchObject({
      totalMinor: 4002800,
    });
  });
  it.each([0, -1, 1.5, 10001])(
    "rejects invalid traveler count %s",
    (travelers) => {
      expect(quoteGroup(demoPackage(), travelers, "", DEMO_NOW).complete).toBe(
        false,
      );
    },
  );
  it("fails closed on missing mandatory prices, ambiguous tiers, expiry, invalid dates and unknown exclusions", () => {
    const item = demoPackage();
    item.priceRules[0]!.fees = [
      { ...item.priceRules[0]!.fees[0]!, amountMinor: null },
    ];
    expect(quoteGroup(item, 4, "", DEMO_NOW).complete).toBe(false);
    const overlap = demoPackage();
    overlap.priceRules = [
      overlap.priceRules[0]!,
      { ...overlap.priceRules[0]!, id: "overlap" },
    ];
    expect(quoteGroup(overlap, 4, "", DEMO_NOW).complete).toBe(false);
    const expired = demoPackage();
    expired.priceRules[0]!.salesUntil = DEMO_NOW;
    expect(quoteGroup(expired, 4, "", DEMO_NOW).complete).toBe(false);
    expect(quoteGroup(demoPackage(), 4, "invalid", DEMO_NOW).complete).toBe(
      false,
    );
    const exclusions = demoPackage();
    exclusions.necessaryExclusionsUnpriced = true;
    expect(quoteGroup(exclusions, 4, "", DEMO_NOW)).toMatchObject({
      complete: true,
      wholeTripBudgetKnown: false,
    });
  });
  it("rejects negative fees and unsupported percentage/coupon discount classifications", () => {
    const item = demoPackage();
    item.priceRules[0]!.fees = [
      { ...item.priceRules[0]!.fees[0]!, amountMinor: -1 },
    ];
    expect(quoteGroup(item, 4, "", DEMO_NOW).complete).toBe(false);
    item.priceRules[0]!.fees = [
      {
        label: "percentage",
        classification: "discount",
        amountMinor: 10,
        unit: "group",
        frequency: "trip",
      } as unknown as Fee,
    ];
    expect(quoteGroup(item, 4, "", DEMO_NOW).complete).toBe(false);
  });
  it("accepts the supported exact amount and rejects overflow without rounding", () => {
    const item = demoPackage();
    item.priceRules[0]!.baseMinor = MAX_MONEY_MINOR;
    item.priceRules[0]!.basis = "per_group";
    item.priceRules[0]!.fees = [];
    expect(quoteGroup(item, 4, "", DEMO_NOW)).toMatchObject({
      totalMinor: MAX_MONEY_MINOR,
    });
    item.priceRules[0]!.basis = "per_person";
    expect(quoteGroup(item, 4, "", DEMO_NOW).complete).toBe(false);
  });
  it("requires the travel window to cover the entire fixed trip", () => {
    const item = demoPackage();
    item.priceRules[0]!.travelFrom = "2026-11-01";
    item.priceRules[0]!.travelUntil = "2026-11-05";
    expect(quoteGroup(item, 4, "2026-11-01", DEMO_NOW).complete).toBe(true);
    expect(quoteGroup(item, 4, "2026-11-02", DEMO_NOW).complete).toBe(false);
    expect(quoteGroup(item, 4, "", DEMO_NOW).complete).toBe(false);
  });
});
describe("matching over isolated candidates; not an RLS test", () => {
  it("projects only explicit public fields even if server records acquire extra private metadata", () => {
    const item = demoPackage();
    Object.assign(item, { privateContact: "do not expose" });
    Object.assign(item.agency, { privateEmail: "hidden@example.test" });
    Object.assign(item.priceRules[0]!.fees[0]!, {
      internalNote: "hidden review",
    });
    const result = publicPackage(item, query(), DEMO_NOW);
    expect(result).not.toHaveProperty("privateContact");
    expect(result?.agency).not.toHaveProperty("privateEmail");
    if (!result?.quote.complete) throw Error("Expected test quote");
    expect(result.quote.fees[0]).not.toHaveProperty("internalNote");
  });
  it("uses the repository's effective reconfirmation policy rather than a fixed client window", async () => {
    const repository: PublicPackageRepository = {
      async candidates() {
        return {
          status: "ready",
          complete: true,
          items: [demoPackage()],
          policy: { reconfirmationDays: 1 },
        };
      },
    };
    expect(await searchPackages(repository, query(), DEMO_NOW)).toMatchObject({
      status: "ready",
      total: 0,
    });
    expect(
      isPubliclyEligible(demoPackage(), DEMO_NOW, { reconfirmationDays: 0 }),
    ).toBe(false);
    expect(
      checkAvailability(demoPackage(), 4, "2026-11-01", DEMO_NOW, {
        reconfirmationDays: 1,
      }).confirmed,
    ).toBe(false);
  });
  it("keeps all fifteen Mustang packages across thirteen agencies including repeated agencies and multi-stop destinations", async () => {
    const first = await searchPackages(
        demoRepository(),
        query({ destination: "mustang", travelers: "4" }),
        DEMO_NOW,
      ),
      second = await searchPackages(
        demoRepository(),
        query({ destination: "mustang", travelers: "4", page: "2" }),
        DEMO_NOW,
      ),
      third = await searchPackages(
        demoRepository(),
        query({ destination: "mustang", travelers: "4", page: "3" }),
        DEMO_NOW,
      );
    expect(first.status).toBe("ready");
    expect(second.status).toBe("ready");
    expect(third.status).toBe("ready");
    if (
      first.status !== "ready" ||
      second.status !== "ready" ||
      third.status !== "ready"
    )
      throw Error("Expected fixtures");
    expect(first.total).toBe(15);
    expect(first.pages).toBe(3);
    const all = [...first.items, ...second.items, ...third.items];
    expect(new Set(all.map((p) => p.agency.id)).size).toBe(13);
    expect(all.filter((p) => p.agency.id === "demo-agency-0")).toHaveLength(2);
    expect(
      all.every((p) => p.destinations.some((d) => d.slug === "mustang")),
    ).toBe(true);
    expect(all[0]).not.toHaveProperty("eligibility");
    expect(all[0]).not.toHaveProperty("priceRules");
  });
  it.each([
    "agencyApproved",
    "agencyActive",
    "subscriptionActive",
    "canPublish",
    "planActive",
    "quotaResolved",
    "revisionApproved",
    "destinationsPublished",
  ] as const)("excludes false %s", (key) => {
    const item = demoPackage();
    item.eligibility[key] = false;
    expect(isPubliclyEligible(item, DEMO_NOW)).toBe(false);
  });
  it.each(["draft", "paused", "archived"] as const)(
    "excludes %s listings",
    (state) => {
      const item = demoPackage();
      item.eligibility.packageState = state;
      expect(publicPackage(item, query(), DEMO_NOW)).toBeNull();
    },
  );
  it("enforces exact subscription end, reconfirmation boundary, revision pointer and invalid timestamps", () => {
    const item = demoPackage();
    item.eligibility.endsAt = DEMO_NOW;
    expect(isPubliclyEligible(item, DEMO_NOW)).toBe(false);
    item.eligibility.endsAt = "2027-01-01T00:00:00Z";
    item.reconfirmedAt = "2026-09-20T12:00:00.000Z";
    expect(isPubliclyEligible(item, DEMO_NOW)).toBe(false);
    item.reconfirmedAt = "invalid";
    expect(isPubliclyEligible(item, DEMO_NOW)).toBe(false);
    item.reconfirmedAt = "2026-10-19T12:00:00.000Z";
    item.reconfirmedRevisionId = "other-agency-revision";
    expect(isPubliclyEligible(item, DEMO_NOW)).toBe(false);
  });
  it("combines strict budgets/duration/origin/interests/date filters", async () => {
    const q = query({
      destination: "mustang",
      departure: "kathmandu",
      maxBudget: "41000",
      minBudget: "40000",
      travelers: "4",
      minDays: "5",
      maxDays: "5",
      interests: "heritage",
      startsOn: "2026-11-01",
      endsOn: "2026-11-05",
      availability: "confirmed",
    });
    const result = await searchPackages(demoRepository(), q, DEMO_NOW);
    expect(result).toMatchObject({ status: "ready", total: 1 });
    const unpriced = demoPackage();
    unpriced.necessaryExclusionsUnpriced = true;
    expect(publicPackage(unpriced, q, DEMO_NOW)).toBeNull();
  });
  it("does not match a title in place of normalized destination relationships", () => {
    const item = demoPackage();
    item.destinations = [];
    expect(
      publicPackage(item, query({ destination: "mustang" }), DEMO_NOW),
    ).toBeNull();
  });
  it("does not mark absent/stale/unknown/sold-out capacity as confirmed", () => {
    const item = demoPackage();
    expect(checkAvailability(item, 4, "", DEMO_NOW).confirmed).toBe(false);
    for (const patch of [
      { confirmedAt: "2026-09-20T12:00:00.000Z" },
      { remaining: null },
      { status: "on_request" as const },
      { status: "sold_out" as const },
    ]) {
      const copy = demoPackage();
      copy.availability = [{ ...copy.availability[0]!, ...patch }];
      expect(checkAvailability(copy, 4, "2026-11-01", DEMO_NOW).confirmed).toBe(
        false,
      );
    }
    item.availability = [{ ...item.availability[0]!, status: "sold_out" }];
    expect(
      publicPackage(item, query({ startsOn: "2026-11-01" }), DEMO_NOW),
    ).toBeNull();
  });
  it("keeps sponsorship separate from organic ranking and removes expired labels", async () => {
    const items = [demoPackage(), demoPackage(1)],
      before = await searchPackages(repo(items), query(), DEMO_NOW);
    items[0]!.sponsorship = null;
    const after = await searchPackages(repo(items), query(), DEMO_NOW);
    if (before.status !== "ready" || after.status !== "ready")
      throw Error("Expected fixtures");
    expect(before.items.map((p) => p.id)).toEqual(after.items.map((p) => p.id));
    expect(before.sponsored).toHaveLength(1);
    expect(after.sponsored).toHaveLength(0);
    items[0]!.sponsorship = {
      startsAt: "2026-10-01T00:00:00Z",
      endsAt: DEMO_NOW,
      entitled: true,
      surface: "package_search",
    };
    expect(publicPackage(items[0]!, query(), DEMO_NOW)?.sponsored).toBe(false);
  });
  it("sanitizes errors and refuses truncated catalogs", async () => {
    expect(
      await searchPackages(demoRepository("error"), query(), DEMO_NOW),
    ).toMatchObject({ status: "error" });
    const incomplete: PublicPackageRepository = {
      async candidates() {
        return {
          status: "ready",
          items: [demoPackage()],
          complete: false,
          policy: { reconfirmationDays: 30 },
        };
      },
    };
    expect(await searchPackages(incomplete, query(), DEMO_NOW)).toMatchObject({
      status: "unavailable",
    });
  });
  it("revalidates comparison IDs and ignores unknown/private/cross-agency selections", async () => {
    const allowed = demoPackage(),
      hidden = demoPackage(1);
    hidden.eligibility.agencyActive = false;
    const items = await comparisonPackages(
      repo([allowed, hidden]),
      query({ compare: "demo-package-1,demo-package-2,unknown-private-id" }),
      DEMO_NOW,
    );
    expect(items.map((p) => p.id)).toEqual([allowed.id]);
  });
  it("strips unknown/private fields from draft catalog DTOs", () => {
    const id = "11111111-1111-4111-8111-111111111111";
    const doc = catalogPackageSchema.parse({
      id,
      slug: "mustang",
      revision_id: id,
      title: "Test",
      duration_days: 5,
      nights: 4,
      agency_id: id,
      agency_name: "Test",
      agency_slug: "test",
      min_travelers: 1,
      max_travelers: 10,
      last_reconfirmed_at: DEMO_NOW,
      price_status: "Select travelers",
      result_source: "organic",
      private_email: "never expose",
    });
    expect(doc).not.toHaveProperty("private_email");
  });
  it("binds a reviewed RPC quote to the selected package, revision and traveler count", () => {
    const id = "11111111-1111-4111-8111-111111111111",
      other = "22222222-2222-4222-8222-222222222222";
    const expected = { packageId: id, revisionId: id, travelers: 4 };
    const quote = {
      complete: true,
      package_id: id,
      revision_id: id,
      price_rule_id: id,
      currency: "NPR",
      total_minor: 10000,
      travelers: 4,
      basis: "per_group",
      whole_trip_budget_known: true,
      availability_status: "not_checked",
      quoted_at: DEMO_NOW,
    };
    expect(readReviewedQuote(quote, expected)).not.toBeNull();
    expect(
      readReviewedQuote({ ...quote, revision_id: other }, expected),
    ).toBeNull();
    expect(
      readReviewedQuote({ ...quote, package_id: other }, expected),
    ).toBeNull();
    expect(readReviewedQuote({ ...quote, travelers: 3 }, expected)).toBeNull();
    expect(
      readReviewedQuote({ ...quote, total_minor: 1.5 }, expected),
    ).toBeNull();
  });
  it("prepares inquiry input without allowing client tenant or role escalation fields", () => {
    const input = {
      packageId: "11111111-1111-4111-8111-111111111111",
      requestId: "11111111-1111-4111-8111-111111111111",
      travelers: 4,
      startsOn: "2026-11-01",
      name: "Demo traveler",
      email: "test@example.test",
      consentVersion: "test-only",
    };
    expect(inquiryRequestSchema.safeParse(input).success).toBe(true);
    expect(
      inquiryRequestSchema.safeParse({
        ...input,
        agencyId: "other-agency",
        role: "admin",
      }).success,
    ).toBe(false);
    expect(
      inquiryRequestSchema.safeParse({ ...input, email: undefined }).success,
    ).toBe(false);
  });
});
