import { describe, expect, it } from "vitest";
import {
  districts,
  provinces,
  districtById,
} from "@/features/experiences/districts";
import {
  emptyPassport,
  passportSchema,
  memorySchema,
  passportProgress,
  achievements,
  districtStatus,
  setDistrictStatus,
  memoryShareText,
} from "@/features/experiences/passport";
import { questionSets, dailySet } from "@/features/experiences/questions";
import {
  emptyChallenge,
  startAttempt,
  answerAttempt,
  expireAttempt,
  correctCount,
  pointsFor,
  pointsHistory,
  challengeSchema,
  challengeSummary,
  countdownSeconds,
} from "@/features/experiences/challenge";
import {
  emptyTogether,
  groupDraftSchema,
  togetherSchema,
  groupEstimate,
  groupPlanningText,
  filterGroupDrafts,
  type TogetherFilters,
} from "@/features/experiences/together";
import { decodeLocal } from "@/components/experiences/local-store";
import { nepalToday } from "@/features/search/query";
import {
  navigationCurrent,
  primaryNavigation,
} from "@/components/layout/navigation";
import { translated } from "@/features/discovery/translations";
import { destinations } from "@/features/discovery/destinations";
const id = "f0000000-0000-4000-8000-000000000001";
const memory = {
  id,
  district: "kaski",
  destination: "Pokhara",
  title: "A local lake memory",
  date: "2020-01-02",
  notes: "Private notes stay private.",
};
const group = () =>
  groupDraftSchema.parse({
    id,
    title: "A local lake plan",
    district: "kaski",
    destination: "Pokhara",
    departure: "Kathmandu",
    start: "2030-01-02",
    duration: 3,
    budgetMinor: 1000000,
    maxGroup: 4,
    interests: ["Nature"],
    description: "A private planning idea with no publication.",
    preferences: "Slow mornings",
    adultsOnly: true,
    updatedAt: "2026-12-20T00:00:00.000Z",
    itinerary: "",
    requirements: "",
    request: "unavailable",
    members: ["You"],
    shortlist: [],
    vote: "",
    expenses: [],
    safetyDraft: "none",
    packages: [],
    packageVote: "",
  });
describe("V4 sourced Nepal directory", () => {
  it("has exactly 77 unique districts and seven named provinces", () => {
    expect(districts).toHaveLength(77);
    expect(new Set(districts.map((d) => d.id)).size).toBe(77);
    expect(provinces).toHaveLength(7);
  });
  it.each(
    provinces.map((p, i) => [p.id, [14, 8, 13, 11, 12, 10, 9][i]] as const),
  )("%s retains its reviewed district count", (province, count) => {
    expect(districts.filter((d) => d.province === province)).toHaveLength(
      count!,
    );
  });
  it("preserves split districts and rejects display labels as IDs", () => {
    expect(districtById("nawalpur")?.province).toBe("gandaki");
    expect(districtById("parasi")?.province).toBe("lumbini");
    expect(districtById("rukum-east")?.province).toBe("lumbini");
    expect(districtById("rukum-west")?.province).toBe("karnali");
    expect(districtById("Mugu, Karnali")).toBeUndefined();
  });
});
describe("V4 self-recorded Passport", () => {
  it("starts empty without fabricated journeys or achievements", () => {
    expect(passportProgress(emptyPassport)).toMatchObject({
      districts: 0,
      provinces: 0,
      journeys: 0,
    });
    expect(achievements(emptyPassport).every((a) => !a.earned)).toBe(true);
  });
  it("deduplicates manual visits and memories for the same district", () => {
    const p = {
      ...emptyPassport,
      visits: ["kaski", "kaski"],
      memories: [memory],
    };
    expect(passportProgress(p)).toMatchObject({
      districts: 1,
      provinces: 1,
      journeys: 1,
    });
    expect(
      achievements(p)
        .filter((a) => a.earned)
        .map((a) => a.id),
    ).toEqual(["districts-1"]);
  });
  it.each([1, 5, 10, 25, 50, 77])(
    "earns the %i district milestone exactly at its boundary",
    (n) => {
      const before = {
        ...emptyPassport,
        visits: districts.slice(0, n - 1).map((d) => d.id),
      };
      const at = {
        ...emptyPassport,
        visits: districts.slice(0, n).map((d) => d.id),
      };
      expect(
        achievements(before).find((a) => a.id === `districts-${n}`)?.earned,
      ).toBe(false);
      expect(
        achievements(at).find((a) => a.id === `districts-${n}`)?.earned,
      ).toBe(true);
    },
  );
  it("requires a district in every province for the province milestone", () => {
    const p = {
      ...emptyPassport,
      visits: provinces.map(
        (p) => districts.find((d) => d.province === p.id)!.id,
      ),
    };
    expect(achievements(p).find((a) => a.id === "provinces-7")?.earned).toBe(
      true,
    );
  });
  it("wishlist never awards a visit, and clearing manual status never deletes memories", () => {
    const p = setDistrictStatus(emptyPassport, "kaski", "wishlist");
    expect(districtStatus(p, "kaski")).toBe("wishlist");
    expect(passportProgress(p).districts).toBe(0);
    const withMemory = { ...p, memories: [memory] };
    expect(
      districtStatus(
        setDistrictStatus(withMemory, "kaski", "unvisited"),
        "kaski",
      ),
    ).toBe("visited");
    expect(withMemory.memories).toHaveLength(1);
  });
  it("removing the only memory removes derived progress when no manual visit remains", () => {
    expect(
      passportProgress({ ...emptyPassport, memories: [memory] }).districts,
    ).toBe(1);
    expect(passportProgress({ ...emptyPassport, memories: [] }).districts).toBe(
      0,
    );
  });
  it.each([
    { ...memory, district: "unknown" },
    { ...memory, date: "2025-02-30" },
    { ...memory, date: "2999-01-01" },
    { ...memory, title: " " },
    { ...memory, notes: "x".repeat(1501) },
    { ...memory, photo: "data:private-image" },
  ])("rejects invalid/unexpected memory input %#", (m) => {
    expect(memorySchema.safeParse(m).success).toBe(false);
  });
  it("trims text, bounds record counts and rejects duplicate memory identifiers", () => {
    expect(memorySchema.parse({ ...memory, title: " Lake " }).title).toBe(
      "Lake",
    );
    expect(
      passportSchema.safeParse({ ...emptyPassport, memories: [memory, memory] })
        .success,
    ).toBe(false);
    expect(
      passportSchema.safeParse({
        ...emptyPassport,
        visits: Array(78).fill("kaski"),
      }).success,
    ).toBe(false);
  });
  it("sharing omits the visit date, private notes and identifiers", () => {
    const text = memoryShareText(memory);
    expect(text).toContain(memory.title);
    expect(text).not.toContain(memory.notes);
    expect(text).not.toContain(memory.date);
    expect(text).not.toContain(id);
  });
});
describe("V4 challenge scoring and persistence", () => {
  it.each([
    [11000, 999, 10],
    [11000, 1000, 10],
    [11000, 10001, 1],
    [11000, 11000, 0],
    [11000, 12000, 0],
  ])(
    "deadline %i at %i displays %i seconds without an eleventh-second frame",
    (deadline, now, display) =>
      expect(countdownSeconds(deadline, now)).toBe(display),
  );
  it("has three sourced sets of exactly five questions, each with four distinct options", () => {
    expect(questionSets).toHaveLength(3);
    for (const set of questionSets) {
      expect(set).toHaveLength(5);
      for (const q of set) {
        expect(q.options).toHaveLength(4);
        expect(new Set(q.options).size).toBe(4);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(4);
        expect(q.source).toMatch(/^https:\/\//);
      }
    }
    expect(questionSets.flat().some((q) => q.photo === "pokhara")).toBe(true);
  });
  it.each([
    [5, 3],
    [4, 2],
    [3, 0],
    [2, 0],
    [1, 0],
    [0, 0],
  ])("%i correct awards %i local GP", (count, points) => {
    let c = startAttempt(emptyChallenge, "2026-12-20", 1000, id);
    let a = c.attempts[0]!;
    for (let i = 0; i < 5; i++) {
      const correct = questionSets[a.set]![i]!.answer;
      a = answerAttempt(
        a,
        i,
        i < count ? correct : (correct + 1) % 4,
        1001 + i,
      );
    }
    c = { ...c, attempts: [a] };
    expect(correctCount(a)).toBe(count);
    expect(pointsFor(count)).toBe(points);
    expect(pointsHistory(c)[0]?.points).toBe(points);
    expect(challengeSchema.safeParse(c).success).toBe(true);
  });
  it("reserves before the first question and cannot start twice that day", () => {
    const c = startAttempt(emptyChallenge, "2026-12-20", 1000, id);
    expect(startAttempt(c, "2026-12-20", 2000, crypto.randomUUID())).toBe(c);
    expect(c.attempts[0]?.deadline).toBe(11000);
  });
  it("rejects repeated answers and late clicks, including exactly at the deadline", () => {
    const a = startAttempt(emptyChallenge, "2026-12-20", 1000, id).attempts[0]!;
    const b = answerAttempt(a, 0, 0, 10999);
    expect(answerAttempt(b, 0, 0, 11000)).toBe(b);
    expect(answerAttempt(a, 0, 0, 11000).answers).toEqual([null]);
    expect(answerAttempt(a, 0, 4, 1001)).toBe(a);
  });
  it("refresh retains deadlines and catches up all five timeouts without free time", () => {
    const a = startAttempt(emptyChallenge, "2026-12-20", 1000, id).attempts[0]!;
    const roundtrip = challengeSchema.parse(
      JSON.parse(JSON.stringify({ version: 1, attempts: [a] })),
    ).attempts[0]!;
    const expired = expireAttempt(roundtrip, 51000);
    expect(expired.answers).toEqual([null, null, null, null, null]);
    expect(correctCount(expired)).toBe(0);
    expect(expireAttempt(expired, 90000)).toBe(expired);
  });
  it("completed attempts cannot earn more on replay or refresh", () => {
    let a = startAttempt(emptyChallenge, "2026-12-20", 0, id).attempts[0]!;
    for (let i = 0; i < 5; i++)
      a = answerAttempt(a, i, questionSets[a.set]![i]!.answer, i + 1);
    expect(answerAttempt(a, 4, 0, 10)).toBe(a);
    const c = { version: 1 as const, attempts: [a] };
    expect(challengeSummary(c, a.day).balance).toBe(3);
    expect(
      pointsHistory(challengeSchema.parse(JSON.parse(JSON.stringify(c)))),
    ).toHaveLength(1);
  });
  it("uses Nepal midnight rather than UTC for the daily date", () => {
    expect(nepalToday(new Date("2026-12-20T18:14:59Z"))).toBe("2026-12-20");
    expect(nepalToday(new Date("2026-12-20T18:15:00Z"))).toBe("2026-12-21");
  });
  it("derives a participation streak ending today or yesterday", () => {
    let c = emptyChallenge;
    for (const day of ["2026-12-18", "2026-12-19"]) {
      c = startAttempt(c, day, 0, crypto.randomUUID());
      c = { ...c, attempts: c.attempts.map((a) => expireAttempt(a, 60000)) };
    }
    expect(challengeSummary(c, "2026-12-20").streak).toBe(2);
    expect(challengeSummary(c, "2026-12-21").streak).toBe(0);
  });
  it("rejects forged extra balance fields, duplicate days and malformed attempts", () => {
    const c = startAttempt(emptyChallenge, "2026-12-20", 0, id);
    expect(challengeSchema.safeParse({ ...c, balance: 9999 }).success).toBe(
      false,
    );
    expect(
      challengeSchema.safeParse({
        ...c,
        attempts: [...c.attempts, ...c.attempts],
      }).success,
    ).toBe(false);
    expect(
      challengeSchema.safeParse({
        ...c,
        attempts: [{ ...c.attempts[0], completedAt: 1 }],
      }).success,
    ).toBe(false);
    expect(dailySet("2026-12-20")).toBe(dailySet("2026-12-20"));
  });
});
describe("V4 local Together contracts", () => {
  it("keeps private query values and duplicates out of package reference URLs", () => {
    expect(
      groupDraftSchema.safeParse({
        ...group(),
        packages: [
          {
            id: "p",
            title: "My reference",
            href: "/agencies/example/packages/reference?token=private",
          },
        ],
      }).success,
    ).toBe(false);
    expect(
      groupDraftSchema.safeParse({
        ...group(),
        shortlist: ["pokhara", "pokhara"],
      }).success,
    ).toBe(false);
  });
  it("allows every actual V3 destination guide in the local shortlist", () => {
    for (const d of destinations)
      expect(
        groupDraftSchema.safeParse({
          ...group(),
          shortlist: [d.slug],
          vote: d.slug,
        }).success,
      ).toBe(true);
  });
  it("has no fabricated initial groups and only local request statuses", () => {
    expect(emptyTogether.drafts).toEqual([]);
    expect(group().request).toBe("unavailable");
  });
  it.each([
    { maxGroup: 1 },
    { maxGroup: 21 },
    { duration: 0 },
    { budgetMinor: 0.5 },
    { adultsOnly: false },
    { start: "2030-02-30" },
    { members: [] },
    { request: "real-approved" },
    { vote: "unknown" },
    { packages: [{ id: "x", title: "x", href: "/ui-preview/marketplace" }] },
  ])("rejects invalid/private-schema expansion %#", (override) => {
    expect(
      groupDraftSchema.safeParse({ ...group(), ...override }).success,
    ).toBe(false);
  });
  it("cannot persist duplicate group identities", () => {
    const g = group();
    expect(
      togetherSchema.safeParse({ version: 1, drafts: [g, g] }).success,
    ).toBe(false);
  });
  it("calculates a simple local estimate in NPR minor units without package fee inference", () => {
    const g = {
      ...group(),
      members: ["A", "B", "C"],
      expenses: [{ label: "Own estimate", amountMinor: 10000 }],
    };
    expect(groupEstimate(g)).toEqual({
      totalMinor: 10000,
      perPersonMinor: 3334,
      remainingDraftPlaces: 1,
    });
  });
  it("local sharing omits names, notes, contacts and private URLs", () => {
    const g = {
      ...group(),
      description: "private description",
      members: ["Private alias"],
      requirements: "private requirements",
    };
    const text = groupPlanningText(g);
    for (const secret of [g.id, g.description, g.members[0]!, g.requirements])
      expect(text).not.toContain(secret);
    expect(text).toContain("not published");
  });
  it("applies actual draft metadata consistently and never fabricates agency results", () => {
    const f: TogetherFilters = {
      term: "Pokhara",
      departure: "Kath",
      date: "2030-01-02",
      duration: "3",
      group: "4",
      budget: "10000",
      interest: "Nature",
      type: "community",
    };
    expect(filterGroupDrafts([group()], f)).toHaveLength(1);
    expect(
      filterGroupDrafts([group()], { ...f, budget: "9999.99" }),
    ).toHaveLength(0);
    expect(filterGroupDrafts([group()], { ...f, duration: "2" })).toHaveLength(
      0,
    );
    expect(filterGroupDrafts([group()], { ...f, type: "agency" })).toHaveLength(
      0,
    );
  });
});
describe("V4 local boundary and four-experience navigation", () => {
  it.each(["not-json", '{"version":2}', "!unavailable", "x".repeat(260001)])(
    "fails closed for unreadable local storage %#",
    (raw) => {
      const p = decodeLocal(raw, passportSchema, emptyPassport);
      expect(p.data).toEqual(emptyPassport);
      expect(p.error).not.toBe("");
    },
  );
  it("treats missing storage as an honest empty state", () => {
    expect(decodeLocal("", passportSchema, emptyPassport)).toEqual({
      data: emptyPassport,
      error: "",
    });
  });
  it("keeps exactly four primary experiences with existing Discover shortcuts", () => {
    expect(primaryNavigation.slice(0, 4).map((n) => n.label)).toEqual([
      "Discover",
      "Passport",
      "Challenge",
      "Together",
    ]);
    expect(
      primaryNavigation.some((n) => n.discover && n.href === "/#trip-finder"),
    ).toBe(true);
  });
  it.each([
    "/destinations/rara",
    "/packages/compare",
    "/agencies/a/packages/b",
    "/",
  ])("%s belongs to Discover", (url) =>
    expect(navigationCurrent("/discover", url)).toBe("location"),
  );
  it.each([
    "Passport",
    "Challenge",
    "Together",
    "Add a memory",
    "Search districts",
    "Untimed practice",
    "Device data controls",
  ])("%s has a Nepali core-control translation", (label) =>
    expect(translated(label, "ne")).not.toBe(label),
  );
});
