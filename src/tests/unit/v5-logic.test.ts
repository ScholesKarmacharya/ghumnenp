import { describe, expect, it } from "vitest";

import {
  computeBalances,
  equalSplit,
  exactSplit,
  parseSplitSidecar,
  percentSplit,
  shareSplit,
  suggestSettlements,
  type SplitExpense,
} from "@/features/v5/split";
import {
  parseDurationRange,
  pickSurpriseDestination,
  rankSurpriseDestinations,
} from "@/features/v5/surprise";
import {
  defaultNotificationPreferences,
  deriveNotifications,
  filterNotifications,
  isWithinQuietHours,
  parseNotificationPreferences,
} from "@/features/v5/notifications";
import { parseJournalExtras } from "@/features/v5/journal";
import { computeRecapStats } from "@/features/v5/recap";
import type { TravelMemory } from "@/features/experiences/passport";

describe("trip split math", () => {
  it("splits equally with deterministic remainder paisa", () => {
    expect(equalSplit(10000, ["a", "b", "c"])).toEqual([
      { memberId: "a", amountMinor: 3334 },
      { memberId: "b", amountMinor: 3333 },
      { memberId: "c", amountMinor: 3333 },
    ]);
    expect(equalSplit(1, ["a", "b"])).toEqual([
      { memberId: "a", amountMinor: 1 },
      { memberId: "b", amountMinor: 0 },
    ]);
  });

  it("splits by percentage with largest-remainder reconciliation", () => {
    const result = percentSplit(10001, [
      { memberId: "a", percent: 50 },
      { memberId: "b", percent: 30 },
      { memberId: "c", percent: 20 },
    ]);
    expect(result).not.toBeNull();
    expect(result!.reduce((s, p) => s + p.amountMinor, 0)).toBe(10001);
    expect(
      percentSplit(100, [
        { memberId: "a", percent: 50 },
        { memberId: "b", percent: 40 },
      ]),
    ).toBeNull();
  });

  it("splits by custom shares and rejects bad weights", () => {
    const result = shareSplit(10000, [
      { memberId: "a", shares: 2 },
      { memberId: "b", shares: 1 },
    ]);
    expect(result).toEqual([
      { memberId: "a", amountMinor: 6667 },
      { memberId: "b", amountMinor: 3333 },
    ]);
    expect(shareSplit(100, [{ memberId: "a", shares: 0 }])).toBeNull();
  });

  it("validates exact splits against membership and total", () => {
    const members = new Set(["a", "b"]);
    expect(
      exactSplit(
        500,
        [
          { memberId: "a", amountMinor: 200 },
          { memberId: "b", amountMinor: 300 },
        ],
        members,
      ),
    ).not.toBeNull();
    expect(
      exactSplit(
        500,
        [
          { memberId: "a", amountMinor: 200 },
          { memberId: "b", amountMinor: 200 },
        ],
        members,
      ),
    ).toBeNull();
    expect(
      exactSplit(500, [{ memberId: "ghost", amountMinor: 500 }], members),
    ).toBeNull();
  });

  it("computes balances and greedy settlements that reconcile to zero", () => {
    const expense: SplitExpense = {
      id: "e1",
      title: "Dinner",
      amountMinor: 9000,
      date: "2026-11-02",
      category: "Food",
      payerIds: ["a"],
      allocations: [
        { memberId: "a", amountMinor: 3000 },
        { memberId: "b", amountMinor: 3000 },
        { memberId: "c", amountMinor: 3000 },
      ],
    };
    const balances = computeBalances(["a", "b", "c"], [expense], []);
    expect(balances.get("a")).toBe(6000);
    expect(balances.get("b")).toBe(-3000);
    const suggestions = suggestSettlements(balances);
    expect(suggestions).toEqual([
      { fromId: "b", toId: "a", amountMinor: 3000 },
      { fromId: "c", toId: "a", amountMinor: 3000 },
    ]);
    const after = computeBalances(
      ["a", "b", "c"],
      [expense],
      suggestions.map((s, i) => ({
        id: `s${i}`,
        fromId: s.fromId,
        toId: s.toId,
        amountMinor: s.amountMinor,
        date: "2026-11-03",
      })),
    );
    expect([...after.values()].every((v) => v === 0)).toBe(true);
  });

  it("parses sidecars defensively, dropping unknown members and bad totals", () => {
    const raw = JSON.stringify({
      expenses: [
        {
          id: "e1",
          title: "Bus",
          amountMinor: 1000,
          date: "2026-11-01",
          category: "Transportation",
          payerIds: ["a"],
          allocations: [{ memberId: "a", amountMinor: 1000 }],
        },
        {
          id: "e2",
          title: "Ghost payer",
          amountMinor: 500,
          date: "2026-11-01",
          category: "Food",
          payerIds: ["ghost"],
          allocations: [{ memberId: "a", amountMinor: 500 }],
        },
        {
          id: "e3",
          title: "Bad total",
          amountMinor: 999,
          date: "2026-11-01",
          category: "Food",
          payerIds: ["a"],
          allocations: [{ memberId: "a", amountMinor: 1 }],
        },
      ],
      settlements: [
        {
          id: "s1",
          fromId: "a",
          toId: "a",
          amountMinor: 100,
          date: "2026-11-02",
        },
      ],
    });
    const parsed = parseSplitSidecar(raw, new Set(["a", "b"]));
    expect(parsed.expenses.map((e) => e.id)).toEqual(["e1"]);
    expect(parsed.settlements).toEqual([]);
    expect(parseSplitSidecar("nope", new Set(["a"])).expenses).toEqual([]);
  });
});

describe("surprise matching", () => {
  it("parses duration ranges from catalog copy", () => {
    expect(parseDurationRange("A suggested 2–4 days, with walks.")).toEqual({
      min: 2,
      max: 4,
    });
    expect(parseDurationRange("Allow a week or more.")).toEqual({
      min: 7,
      max: 30,
    });
    expect(parseDurationRange("Two relaxed days.")).toEqual({
      min: 1,
      max: 30,
    });
  });

  it("ranks by interest overlap and never repeats in a session", () => {
    const prefs = {
      departure: "kathmandu",
      days: 4,
      budgetPerPersonNpr: 0,
      travelers: 2,
      interests: ["wildlife"],
      unexploredOnly: false,
    };
    const ranked = rankSurpriseDestinations(prefs, new Set(), new Set());
    expect(ranked[0]?.destination.slug).toBe("chitwan");
    const first = pickSurpriseDestination(prefs, new Set(), new Set(), () => 0);
    const second = pickSurpriseDestination(
      prefs,
      new Set(first ? [first.destination.slug] : []),
      new Set(),
      () => 0,
    );
    expect(second?.destination.slug).not.toBe(first?.destination.slug);
  });

  it("honours unexplored-only against visited and saved slugs", () => {
    const ranked = rankSurpriseDestinations(
      {
        departure: "kathmandu",
        days: 4,
        budgetPerPersonNpr: 0,
        travelers: 2,
        interests: [],
        unexploredOnly: true,
      },
      new Set(),
      new Set(["mustang", "pokhara"]),
    );
    expect(ranked.some((m) => m.destination.slug === "mustang")).toBe(false);
  });
});

describe("notifications", () => {
  const memory = (overrides: Partial<TravelMemory> = {}): TravelMemory => ({
    id: "m1",
    district: "mustang",
    destination: "Jomsom",
    date: "2025-11-21",
    title: "Mustang mornings",
    notes: "",
    ...overrides,
  });

  it("derives only real local events plus labelled fixtures", () => {
    const items = deriveNotifications({
      memories: [memory()],
      visitedDistricts: ["mustang", "pokhara"],
      challengeCompletedDays: new Set(["2026-11-20"]),
      today: "2026-11-21",
      nowIso: "2026-11-21T10:00:00.000Z",
      savedDestinationSlugs: ["mustang"],
      togetherTrips: [{ id: "t1", title: "Mustang loop", start: "2026-12-01" }],
      distribution: "development",
    });
    const kinds = items.map((item) => item.kind);
    expect(kinds).toContain("challenge");
    expect(kinds).toContain("together");
    expect(items.find((i) => i.kind === "packages")?.source).toBe("fixture");
    expect(items.find((i) => i.kind === "journal")?.title).toBe(
      "A memory from this day",
    );
  });

  it("filters by kind and unread, and parses preferences defensively", () => {
    const items = deriveNotifications({
      memories: [],
      visitedDistricts: [],
      challengeCompletedDays: new Set<string>(),
      today: "2026-11-21",
      nowIso: "2026-11-21T10:00:00.000Z",
      savedDestinationSlugs: [],
      togetherTrips: [],
      distribution: "development",
    });
    expect(
      filterNotifications(items, "unread", new Set(items.map((i) => i.id))),
    ).toEqual([]);
    expect(
      filterNotifications(items, "challenge", new Set()).length,
    ).toBeGreaterThan(0);
    expect(parseNotificationPreferences("garbage")).toEqual(
      defaultNotificationPreferences,
    );
    const parsed = parseNotificationPreferences(
      JSON.stringify({
        enabled: { challenge: false, bogus: true },
        frequency: "weekly",
        quietStart: "22:00",
        quietEnd: "07:00",
      }),
    );
    expect(parsed.enabled.challenge).toBe(false);
    expect(parsed.frequency).toBe("weekly");
    expect(parsed.quietStart).toBe("22:00");
  });

  it("detects overnight quiet hours", () => {
    const prefs = {
      ...defaultNotificationPreferences,
      quietStart: "22:00",
      quietEnd: "07:00",
    };
    expect(isWithinQuietHours(prefs, new Date(2026, 10, 21, 23, 0))).toBe(true);
    expect(isWithinQuietHours(prefs, new Date(2026, 10, 21, 12, 0))).toBe(
      false,
    );
  });
});

describe("journal extras", () => {
  it("keeps bounded photos and companions, drops malformed entries", () => {
    const parsed = parseJournalExtras(
      JSON.stringify({
        m1: {
          photos: ["data:image/jpeg;base64,abc", "https://evil.test/x.jpg"],
          companions: ["Asha", "", 42],
        },
        m2: "junk",
      }),
    );
    expect(parsed.m1?.companions).toEqual(["Asha"]);
    expect(parsed.m1?.photos).toEqual(["data:image/jpeg;base64,abc"]);
    expect(parsed.m2).toBeUndefined();
    expect(parseJournalExtras(null)).toEqual({});
  });
});

describe("wrapped recap stats", () => {
  const memory = (overrides: Partial<TravelMemory> = {}): TravelMemory => ({
    id: "m1",
    district: "mustang",
    destination: "Jomsom",
    date: "2026-05-10",
    title: "Mustang mornings",
    notes: "",
    ...overrides,
  });

  it("separates lifetime stamps from period activity", () => {
    const stats = computeRecapStats({
      memories: [
        memory(),
        memory({
          id: "m2",
          district: "pokhara",
          destination: "Pokhara",
          date: "2026-05-12",
        }),
      ],
      visits: ["chitwan"],
      challenge: {
        version: 1,
        attempts: [
          {
            id: "11111111-1111-4111-8111-111111111111",
            day: "2026-05-11",
            set: 0,
            answers: [0, 1, 2, 3],
            deadline: 0,
            completedAt: 1,
          },
        ],
      },
      period: { kind: "annual", year: 2026 },
    });
    expect(stats.districtsExplored).toBe(2);
    expect(stats.passportStamps).toBe(3);
    expect(stats.journalMemories).toBe(2);
    expect(stats.travelDays).toBe(2);
    expect(stats.challengeDays).toBe(1);
  });

  it("scopes a single-trip recap to that memory only", () => {
    const stats = computeRecapStats({
      memories: [memory(), memory({ id: "m2", date: "2026-06-01" })],
      visits: [],
      challenge: { version: 1, attempts: [] },
      period: { kind: "trip", memoryId: "m1" },
    });
    expect(stats.journalMemories).toBe(1);
    expect(stats.hasHistory).toBe(true);
  });
});
