import { describe, it, expect } from "vitest";
import { districts, provinces } from "@/features/experiences/districts";
import {
  stampRegistry,
  passportCountry,
} from "@/features/experiences/stamp-registry";
import {
  emptyPassport,
  passportProgress,
} from "@/features/experiences/passport";
import {
  personalDetailsSchema,
  passportProfileSchema,
  publicPassportSummary,
  claimDemonstration,
  claimStoreSchema,
  collectionProgress,
  type ClaimStore,
} from "@/features/experiences/passport-personal";
import {
  learningBank,
  questionSets,
  dailySet,
  monthlyQuestions,
  validateQuestionBank,
  categoryTargets,
} from "@/features/experiences/quiz-bank";
import {
  beginChallenge,
  emptyChallengeV41,
  answerChallenge,
  expireChallenge,
  questionsFor,
  gpFor,
  pointsLedger,
  challengeV41Schema,
  learningSummary,
  periodEnd,
  seasonFor,
  rewardLevel,
  anonymousRanking,
  secondsRemaining,
  type ChallengeKind,
} from "@/features/experiences/challenge-v41";
import { nepalToday } from "@/features/search/query";
const id = "f1000000-0000-4000-8000-000000000001",
  other = "f1000000-0000-4000-8000-000000000002";
const day = "2026-12-21",
  now = Date.parse("2026-12-21T03:00:00Z");
const profile = () =>
  passportProfileSchema.parse({
    id,
    fullName: "Private Traveler",
    home: "Private Home",
    birthDate: "1990-01-02",
    photo: "",
    interests: [],
    personality: "Nature lover",
    reference: "LOCAL-NP-" + id.replaceAll("-", "").toUpperCase(),
    createdAt: new Date(now).toISOString(),
    source: "device-local-demonstration",
  });
const booking = () => ({
  id,
  traveler: id,
  title: "Controlled itinerary demonstration",
  districts: ["kaski", "tanahun"],
  completedDistricts: ["kaski", "tanahun"],
  status: "completed" as const,
  date: day,
  code: "DEMO-CODE",
  expires: now + 1000,
  claimed: false,
});
const claimStore = (): ClaimStore => ({
  version: 1,
  bookings: [booking()],
  claims: [],
});
function completed(correct: number, kind: ChallengeKind = "daily", on = day) {
  const start = Date.parse(on + "T03:00:00Z");
  let a = beginChallenge(emptyChallengeV41, on, start, id, kind).attempts[0]!;
  for (let i = 0; i < questionsFor(a).length; i++) {
    const q = questionsFor(a)[i]!;
    a = answerChallenge(
      a,
      i,
      i < correct ? q.answer : (q.answer + 1) % 4,
      start + i + 1,
    );
  }
  return a;
}
describe("V4.1 permanent, sourced stamp registry", () => {
  it("covers exactly the 77 current district identities and seven provinces", () => {
    expect(stampRegistry).toHaveLength(77);
    expect(new Set(stampRegistry.map((s) => s.id))).toEqual(
      new Set(districts.map((d) => d.id)),
    );
    expect(new Set(stampRegistry.map((s) => s.province)).size).toBe(7);
    expect(passportCountry.brand).toMatchObject({
      logo: "/images/ghumnelogo.png",
      width: 474,
      height: 158,
    });
  });
  it.each(stampRegistry)(
    "$id has fixed reviewed geography, shape, color and version",
    (stamp) => {
      expect(districts.find((d) => d.id === stamp.id)?.province).toBe(
        stamp.province,
      );
      expect(provinces.some((p) => p.id === stamp.province)).toBe(true);
      expect(stamp.shape).toBe(
        { mountain: "mountain", hill: "oval", terai: "rectangle" }[
          stamp.collection as "hill"
        ],
      );
      expect(stamp.color).toMatch(/^#[A-Fa-f0-9]{6}$/);
      expect(stamp.designVersion).toBe("NP-1.0.0");
      expect(stamp.classificationSources).toEqual(["nrb-2024", "ndri-2022"]);
      expect(structuredClone(stamp)).toEqual(stamp);
    },
  );
  it.each([
    ["mountain", 16],
    ["hill", 40],
    ["terai", 21],
  ])("retains %s coverage %i", (collection, count) =>
    expect(
      stampRegistry.filter((s) => s.collection === collection),
    ).toHaveLength(count as number),
  );
  it.each([
    ["mustang", "mountain"],
    ["ilam", "oval"],
    ["rupandehi", "rectangle"],
    ["kaski", "oval"],
    ["rukum-east", "oval"],
    ["rukum-west", "oval"],
    ["nawalpur", "rectangle"],
    ["parasi", "rectangle"],
  ])("reviews mixed-terrain/split district %s", (id, shape) =>
    expect(stampRegistry.find((s) => s.id === id)?.shape).toBe(shape),
  );
});
describe("V4.1 private personalization and collection entitlements", () => {
  it("requires only a bounded name and permits no unnecessary identity document fields", () => {
    expect(
      personalDetailsSchema.safeParse({
        fullName: "A",
        birthDate: "",
        home: "",
        photo: "",
        personality: "",
        interests: [],
      }).success,
    ).toBe(true);
    expect(
      personalDetailsSchema.safeParse({ ...profile(), citizenship: "invented" })
        .success,
    ).toBe(false);
    expect(
      personalDetailsSchema.safeParse({ ...profile(), fullName: "  " }).success,
    ).toBe(false);
  });
  it.each(["2100-01-01", "2026-02-30", "1899-12-31"])(
    "rejects invalid/private future birth date %s",
    (birthDate) =>
      expect(
        passportProfileSchema.safeParse({ ...profile(), birthDate }).success,
      ).toBe(false),
  );
  it.each([
    "https://untrusted.invalid/photo.jpg",
    "javascript:alert(1)",
    "data:image/svg+xml;base64,ABC",
  ])("rejects nonlocal/risky photo %s", (photo) =>
    expect(
      passportProfileSchema.safeParse({ ...profile(), photo }).success,
    ).toBe(false),
  );
  it("ties the LOCAL reference to its own profile identity", () =>
    expect(
      passportProfileSchema.safeParse({
        ...profile(),
        reference: "LOCAL-NP-" + other.replaceAll("-", "").toUpperCase(),
      }).success,
    ).toBe(false));
  it("excludes private fields from the explicit default share projection", () => {
    const p = profile(),
      text = publicPassportSummary(p, emptyPassport);
    for (const value of [p.fullName, p.home, p.birthDate, p.reference, p.id])
      expect(text).not.toContain(value);
    expect(text).toContain("0/77");
  });
  it("claims only actually completed districts, never all booked destinations", () => {
    const s = claimStore();
    s.bookings[0]!.completedDistricts = ["kaski"];
    const result = claimDemonstration(s, "DEMO-CODE", id, now);
    expect(result.state).toBe("success");
    expect(result.data.claims[0]!.districts).toEqual(["kaski"]);
    expect(claimStoreSchema.safeParse(result.data).success).toBe(true);
  });
  it.each([
    "upcoming",
    "in-progress",
    "cancelled",
    "verification-pending",
    "disputed",
  ] as const)("denies %s itinerary", (status) => {
    const s = claimStore();
    s.bookings[0]!.status = status;
    expect(claimDemonstration(s, "DEMO-CODE", id, now).state).toBe(
      "ineligible-booking",
    );
  });
  it("rejects invalid, expired-at-boundary and wrong-traveler codes", () => {
    expect(claimDemonstration(claimStore(), "unknown", id, now).state).toBe(
      "invalid",
    );
    expect(
      claimDemonstration(claimStore(), "DEMO-CODE", id, now + 1000).state,
    ).toBe("expired");
    expect(
      claimDemonstration(claimStore(), "DEMO-CODE", other, now).state,
    ).toBe("wrong-traveler");
  });
  it("prevents duplicate claims and distinguishes unique districts, visits and real verification", () => {
    const once = claimDemonstration(claimStore(), "DEMO-CODE", id, now);
    const twice = claimDemonstration(once.data, "DEMO-CODE", id, now);
    expect(twice.state).toBe("already-collected");
    expect(twice.data.claims).toHaveLength(1);
    expect(collectionProgress(emptyPassport, once.data, id)).toMatchObject({
      districts: 2,
      provinces: 1,
      verified: 0,
      demonstrationVisits: 1,
    });
    expect(collectionProgress(emptyPassport, once.data, other).districts).toBe(
      0,
    );
    expect(
      collectionProgress(
        { ...emptyPassport, visits: ["kaski", "kaski"] },
        once.data,
        id,
      ).districts,
    ).toBe(2);
    expect(
      passportProgress({ ...emptyPassport, visits: ["kaski", "kaski"] })
        .districts,
    ).toBe(1);
  });
  it("rejects fabricated/duplicate claims without a completed matching booking", () => {
    const s = claimDemonstration(claimStore(), "DEMO-CODE", id, now).data;
    expect(
      claimStoreSchema.safeParse({ ...s, claims: [...s.claims, ...s.claims] })
        .success,
    ).toBe(false);
    expect(claimStoreSchema.safeParse({ ...s, bookings: [] }).success).toBe(
      false,
    );
  });
});
describe("V4.1 reviewed learning subset and no-repeat cycles", () => {
  it("reports the exact reviewed subset instead of claiming 1100 completed", () => {
    expect(learningBank).toHaveLength(90);
    expect(Object.values(categoryTargets).reduce((a, b) => a + b, 0)).toBe(
      1100,
    );
    expect(validateQuestionBank(learningBank)).toEqual([]);
  });
  it.each(learningBank)(
    "$id has four distinct answers, provenance and review version",
    (q) => {
      expect(q.options).toHaveLength(4);
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.answer]).toBeTruthy();
      expect(q.source).toMatch(/^https:\/\/(www.nrb.org.np|ntb.gov.np)\//);
      expect(q.sourceLocator).not.toBe("");
      expect(q.reviewStatus).toBe("source-reviewed");
      expect(q.version).toBe("NP-learning-1");
      expect(q.prompt.length).toBeLessThanOrEqual(100);
    },
  );
  it("rejects superficial rewrites reusing the same factual key", () =>
    expect(
      validateQuestionBank([
        ...learningBank,
        {
          ...learningBank[0]!,
          id: "duplicate",
          prompt: "A differently worded version?",
        },
      ]),
    ).not.toEqual([]));
  it("cycles each daily fact once before repeating", () => {
    const all = Array.from({ length: 30 }, (_, i) => {
      const d = new Date(Date.parse(day + "T00:00:00Z") + i * 86400000)
        .toISOString()
        .slice(0, 10);
      return questionSets[dailySet(d)]!.map((q) => q.id);
    }).flat();
    expect(all).toHaveLength(90);
    expect(new Set(all).size).toBe(90);
  });
  it("cycles each monthly fact once before repeating", () => {
    const ids = Array.from({ length: 9 }, (_, i) =>
      monthlyQuestions(`2026-${String(i + 1).padStart(2, "0")}`).map(
        (q) => q.id,
      ),
    ).flat();
    expect(new Set(ids).size).toBe(90);
  });
});
describe("V4.1 exact deadlines and atomic local demonstration scoring", () => {
  it.each([0, 1, 2, 3])("daily %i correct follows 0/0/1/2 GP", (correct) =>
    expect(gpFor(correct)).toBe([0, 0, 1, 2][correct]),
  );
  it.each(Array.from({ length: 11 }, (_, i) => i))(
    "monthly %i follows all approved scoring boundaries",
    (correct) =>
      expect(gpFor(correct, "monthly")).toBe(Math.max(0, correct - 5)),
  );
  it.each([-1, 1.5, 4, 10, Infinity, NaN])(
    "does not use previous daily scoring for %s",
    (correct) => expect(gpFor(correct)).toBe(0),
  );
  it("sets exactly five seconds, four answer options and three questions", () => {
    const a = beginChallenge(emptyChallengeV41, day, now, id).attempts[0]!;
    expect(a.deadline - now).toBe(5000);
    expect(questionsFor(a)).toHaveLength(3);
    expect(secondsRemaining(a, now - 2000)).toBe(5);
    expect(secondsRemaining(a, now + 4999)).toBe(1);
    expect(secondsRemaining(a, now + 5000)).toBe(0);
  });
  it("catches up all three timed-out questions within 15 seconds", () => {
    const a = beginChallenge(emptyChallengeV41, day, now, id).attempts[0]!;
    const b = expireChallenge(a, now + 15000);
    expect(b.answers).toEqual([null, null, null]);
    expect(b.completedAt).not.toBeNull();
    expect(gpFor(0)).toBe(0);
    expect(expireChallenge(b, now + 30000)).toBe(b);
  });
  it("does not reset deadlines through refresh or backgrounding", () => {
    const a = beginChallenge(emptyChallengeV41, day, now, id).attempts[0]!;
    const refreshed = challengeV41Schema.parse(
      JSON.parse(JSON.stringify({ version: 2, attempts: [a] })),
    ).attempts[0]!;
    expect(expireChallenge(refreshed, now + 6000)).toMatchObject({
      answers: [null],
      deadline: now + 10000,
    });
  });
  it("rejects changing answered questions and duplicate submissions", () => {
    const a = beginChallenge(emptyChallengeV41, day, now, id).attempts[0]!,
      once = answerChallenge(a, 0, 1, now + 1);
    expect(answerChallenge(once, 0, 2, now + 2)).toBe(once);
    expect(answerChallenge(a, 0, 3, now + 5000).answers[0]).toBeNull();
  });
  it("retains one daily and one monthly attempt per respective period", () => {
    let c = beginChallenge(emptyChallengeV41, day, now, id);
    expect(beginChallenge(c, day, now, other)).toBe(c);
    c = beginChallenge(c, day, now, other, "monthly");
    expect(c.attempts).toHaveLength(2);
    expect(
      beginChallenge(
        c,
        "2026-12-22",
        now + 86400000,
        crypto.randomUUID(),
        "monthly",
      ),
    ).toBe(c);
  });
  it("derives unique stable ledger identities and never scores a partial attempt", () => {
    const a = completed(3);
    const c = { version: 2 as const, attempts: [a] };
    expect(pointsLedger(c)).toMatchObject([
      { id: "v41:daily:2026-12-21", points: 2 },
    ]);
    expect(
      pointsLedger(challengeV41Schema.parse(JSON.parse(JSON.stringify(c)))),
    ).toEqual(pointsLedger(c));
    expect(
      challengeV41Schema.safeParse({ ...c, attempts: [a, { ...a, id: other }] })
        .success,
    ).toBe(false);
    expect(
      pointsLedger(beginChallenge(emptyChallengeV41, day, now, id)),
    ).toEqual([]);
  });
  it("clamps a midnight deadline and cannot earn after the period", () => {
    const end = periodEnd(day, "daily"),
      a = beginChallenge(emptyChallengeV41, day, end - 1000, id).attempts[0]!;
    expect(a.deadline).toBe(end);
    expect(expireChallenge(a, end).answers).toEqual([null, null, null]);
  });
  it("retains scores from zero-point participation for a participation streak", () => {
    const a = completed(0),
      b = { ...completed(0, "daily", "2026-12-20"), id: other };
    expect(
      learningSummary({ version: 2, attempts: [a, b] }, day),
    ).toMatchObject({ streak: 2, balance: 0, lifetime: 0 });
    expect(
      learningSummary({ version: 2, attempts: [a, b] }, "2026-12-23").streak,
    ).toBe(0);
  });
});
describe("V4.1 Nepal calendar seasons, privacy and rewards", () => {
  it.each([
    ["2026-01-01", 90, 195],
    ["2024-01-01", 91, 197],
    ["2026-10-01", 92, 199],
  ])("uses real calendar maximum at %s", (day, days, max) =>
    expect(seasonFor(day as string)).toMatchObject({ days, maximum: max }),
  );
  it("resets season contribution without deleting lifetime records", () => {
    const a = completed(3, "daily", "2026-03-31"),
      b = { ...completed(3, "daily", "2026-04-01"), id: other };
    const s = learningSummary({ version: 2, attempts: [a, b] }, "2026-04-01");
    expect(s).toMatchObject({ balance: 2, lifetime: 4 });
    expect(s.previous).toEqual([{ id: "2026-Q1", points: 2 }]);
  });
  it.each([
    [149, 0],
    [150, 1],
    [164, 1],
    [165, 2],
    [179, 2],
    [180, 3],
    [199, 3],
  ])("%i GP qualifies only highest level %i", (points, level) =>
    expect(rewardLevel(points)).toBe(level),
  );
  it("crosses Nepal midnight at 18:15 UTC", () => {
    expect(nepalToday(new Date("2026-12-31T18:14:59Z"))).toBe("2026-12-31");
    expect(nepalToday(new Date("2026-12-31T18:15:00Z"))).toBe("2027-01-01");
    expect(seasonFor("2027-01-01").id).toBe("2027-Q1");
  });
  it("returns only rank and GP with competition ranking for ties", () => {
    expect(anonymousRanking([180, 195, 192, 192])).toEqual([
      { rank: 1, points: 195 },
      { rank: 2, points: 192 },
      { rank: 2, points: 192 },
      { rank: 4, points: 180 },
    ]);
    expect(anonymousRanking([])).toEqual([]);
  });
});
