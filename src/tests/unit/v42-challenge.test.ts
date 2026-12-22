import { describe, it, expect } from "vitest";
import {
  bankV42,
  bankReport,
  validateBankV42,
  difficultyTargets,
  questionById,
} from "@/features/experiences/quiz-bank-v42";
import {
  selectV42,
  difficultyMix,
  monthlyReserve,
} from "@/features/experiences/quiz-selection-v42";
import {
  beginV42,
  answerV42,
  expireV42,
  scoreV42,
  correctV42,
  emptyV42,
  challengeV42Schema,
  seasonV42,
  tierV42,
  summaryV42,
  activeV42,
  nepalDayAt,
  type AttemptV42,
} from "@/features/experiences/challenge-v42";
import {
  beginChallenge,
  answerChallenge,
  questionsFor,
  emptyChallengeV41,
  periodEnd,
} from "@/features/experiences/challenge-v41";
const day = "2027-01-01",
  now = Date.parse(day + "T06:00:00Z"),
  id = "11111111-1111-4111-8111-111111111111";
function attempt(kind: "daily" | "monthly" = "daily") {
  return beginV42(emptyV42, day, now, id, kind).attempts[0]!;
}
function complete(n: number, kind: "daily" | "monthly" = "daily") {
  let a = attempt(kind);
  const qs = selectV42(day, kind);
  for (let i = 0; i < qs.length; i++)
    a = answerV42(
      a,
      i,
      i < n ? qs[i]!.answer : (qs[i]!.answer + 1) % qs[i]!.options.length,
      now + i * 100,
    );
  return a;
}
describe("V4.2 source-reviewed bank", () => {
  it("reports actual counts and no invented approval", () => {
    const r = bankReport();
    expect(r.total).toBe(bankV42.length);
    expect(r.total).toBeGreaterThan(90);
    expect(r.total).toBeLessThan(1100);
    expect(r.errors).toEqual([]);
    expect(r.unverifiedApproved).toBe(0);
    expect(Object.values(r.difficulty).reduce((a, b) => a + b, 0)).toBe(
      r.total,
    );
    expect(Object.values(difficultyTargets).reduce((a, b) => a + b, 0)).toBe(
      1100,
    );
    expect(questionById.size).toBe(r.total);
  });
  it("rejects repeated facts, IDs, normalized prompts and invalid source/options", () => {
    expect(validateBankV42([bankV42[0]!, bankV42[0]!])).not.toEqual([]);
    expect(
      validateBankV42([
        { ...bankV42[0]!, options: ["a", "A", "b", "c"], source: "" },
      ]),
    ).not.toEqual([]);
  });
  for (const kind of ["daily", "monthly"] as const)
    for (const day of [
      "2027-01-01",
      "2027-02-28",
      "2027-03-31",
      "2028-02-29",
      "2028-12-31",
    ])
      it(`${kind} exact difficulty and balanced options ${day}`, () => {
        const q = selectV42(day, kind);
        expect(q.map((v) => v.difficulty)).toEqual(difficultyMix[kind]);
        expect(new Set(q.map((v) => v.id)).size).toBe(q.length);
        expect(q).toEqual(selectV42(day, kind));
        const counts = [0, 0, 0, 0];
        q.filter((v) => v.options.length === 4).forEach(
          (v) => (counts[v.answer] = (counts[v.answer] ?? 0) + 1),
        );
        expect(Math.max(...counts) - Math.min(...counts)).toBeLessThanOrEqual(
          1,
        );
        q.filter((v) => v.format !== "true-false").forEach((v) =>
          expect(v.options[v.answer]).toBe(
            questionById.get(v.id)!.options[questionById.get(v.id)!.answer],
          ),
        );
      });
  it("no monthly-monthly or daily-monthly overlap for all days in four quarters", () => {
    for (const year of [2027, 2028])
      for (const m of [1, 4, 7, 10]) {
        const start = `${year}-${String(m).padStart(2, "0")}-01`,
          season = seasonV42(start),
          reserved = [...monthlyReserve(start).values()]
            .flat()
            .map((q) => q.id),
          monthly = [m, m + 1, m + 2].flatMap((month) =>
            selectV42(
              `${year}-${String(month).padStart(2, "0")}-01`,
              "monthly",
            ).map((q) => q.id),
          );
        expect(new Set(monthly).size).toBe(30);
        expect(new Set(reserved)).toEqual(new Set(monthly));
        for (let i = 0; i < season.days; i++) {
          const d = new Date(Date.parse(start + "T00:00:00Z") + i * 86400000)
            .toISOString()
            .slice(0, 10);
          expect(
            selectV42(d, "daily").some((q) => reserved.includes(q.id)),
          ).toBe(false);
        }
      }
  });
  it("monthly photo is a reviewed existing fact, not a duplicate question", () => {
    expect(selectV42(day, "monthly").some((q) => q.photo === "pokhara")).toBe(
      true,
    );
    expect(bankV42.filter((q) => q.factKey === "phewa:city")).toHaveLength(1);
  });
});
describe("V4.2 scoring, timing and persistence", () => {
  it("monthly binary format rejects options outside its two choices", () => {
    let a = attempt("monthly");
    const qs = selectV42(day, "monthly");
    for (let i = 0; i < 5; i++) a = answerV42(a, i, qs[i]!.answer, now + i);
    expect(qs[5]!.options).toHaveLength(2);
    expect(answerV42(a, 5, 2, now + 5)).toBe(a);
    expect(answerV42(a, 5, 3, now + 5)).toBe(a);
  });
  for (const kind of ["daily", "monthly"] as const)
    for (let n = 0; n <= (kind === "daily" ? 5 : 10); n++)
      it(`${kind} all score ${n}`, () => {
        const a = complete(n, kind);
        expect(correctV42(a)).toBe(n);
        expect(a.earnedGp).toBe(
          kind === "daily" ? Math.max(0, n - 2) : Math.max(0, n - 5),
        );
        expect(
          challengeV42Schema.safeParse({ version: 3, attempts: [a] }).success,
        ).toBe(true);
      });
  for (const n of [-1, 1.5, NaN, Infinity, 11])
    it(`invalid score ${n}`, () => expect(scoreV42(n)).toBe(0));
  it("one period and unique id, including completed and legacy attempts", () => {
    let c = beginV42(emptyV42, day, now, id);
    expect(beginV42(c, day, now, "22222222-2222-4222-8222-222222222222")).toBe(
      c,
    );
    c = { ...c, attempts: [complete(5)] };
    expect(beginV42(c, day, now, id)).toBe(c);
    const old = beginChallenge(emptyChallengeV41, day, now, id);
    expect(beginV42(emptyV42, day, now, id, "daily", old)).toBe(emptyV42);
  });
  it("strict boundary rejects old scoring period and mismatched day", () => {
    expect(activeV42("2026-12-31")).toBe(false);
    expect(activeV42(day)).toBe(true);
    expect(beginV42(emptyV42, "2026-12-31", now, id)).toBe(emptyV42);
    expect(beginV42(emptyV42, "2027-01-02", now, id)).toBe(emptyV42);
  });
  for (const kind of ["daily", "monthly"] as const)
    it(`${kind} timer, race, refresh catchup and max total`, () => {
      const a = attempt(kind),
        duration = kind === "daily" ? 5000 : 10000;
      expect(a.deadline - now).toBe(duration);
      expect(answerV42(a, 0, 0, a.deadline).answers).toEqual([null]);
      const answered = answerV42(
        a,
        0,
        selectV42(day, kind)[0]!.answer,
        a.deadline - 1,
      );
      expect(answerV42(answered, 0, 0, a.deadline - 1)).toBe(answered);
      expect(expireV42(answered, a.deadline - 1)).toBe(answered);
      const expired = expireV42(
        a,
        now + duration * (kind === "daily" ? 5 : 10) + 90000,
      );
      expect(expired.answers.every((v) => v === null)).toBe(true);
      expect(expired.earnedGp).toBe(0);
      expect(expired.completedAt! - now).toBe(
        duration * (kind === "daily" ? 5 : 10),
      );
      expect(JSON.parse(JSON.stringify(expired))).toEqual(expired);
      expect(
        challengeV42Schema.safeParse({ version: 3, attempts: [expired] })
          .success,
      ).toBe(true);
    });
  it("Nepal midnight, month and year boundaries cap timers", () => {
    expect(nepalDayAt(Date.parse("2026-12-31T18:14:59Z"))).toBe("2026-12-31");
    expect(nepalDayAt(Date.parse("2026-12-31T18:15:00Z"))).toBe(day);
    for (const d of ["2027-01-31", "2027-12-31"])
      for (const kind of ["daily", "monthly"] as const) {
        const end = periodEnd(d, kind),
          a = beginV42(emptyV42, d, end - 1, id, kind).attempts[0]!;
        expect(a.deadline).toBe(end);
        const expired = expireV42(a, end);
        expect(expired.answers).toHaveLength(kind === "daily" ? 5 : 10);
        expect(expired.completedAt).toBe(end);
      }
  });
  it("strict schema rejects tampered rule, duplicate period, malformed answer and award", () => {
    const a = complete(5);
    for (const bad of [
      { ...a, earnedGp: 5 },
      { ...a, scoringVersion: "v41" },
      { ...a, answers: [9] },
      { ...a, deadline: periodEnd(day, "daily") + 1 },
    ])
      expect(
        challengeV42Schema.safeParse({ version: 3, attempts: [bad] }).success,
      ).toBe(false);
    expect(
      challengeV42Schema.safeParse({ version: 3, attempts: [a, a] }).success,
    ).toBe(false);
  });
});
describe("Versioned seasons and preserved history", () => {
  for (const [d, days, max] of [
    ["2027-01-01", 90, 285],
    ["2027-04-01", 91, 288],
    ["2027-07-01", 92, 291],
    ["2028-01-01", 91, 288],
  ] as const)
    it(`${d} actual seasonal maximum`, () => {
      expect(seasonV42(d)).toMatchObject({ days, maximum: max });
    });
  for (const [n, tier] of [
    [0, 0],
    [229, 0],
    [230, 3],
    [254, 3],
    [255, 2],
    [274, 2],
    [275, 1],
    [291, 1],
  ] as const)
    it(`highest-only tier boundary ${n}`, () => expect(tierV42(n)).toBe(tier));
  it("old 3/3 still earns 2 GP; no retroactive five-question calculation", () => {
    const oldDay = "2026-12-21",
      time = Date.parse(oldDay + "T06:00:00Z");
    let old = beginChallenge(emptyChallengeV41, oldDay, time, id);
    let a = old.attempts[0]!;
    for (let i = 0; i < 3; i++)
      a = answerChallenge(a, i, questionsFor(a)[i]!.answer, time + i * 100);
    old = { ...old, attempts: [a] };
    const original = JSON.stringify(old),
      s = summaryV42({ version: 3, attempts: [complete(5)] }, old, day);
    expect(s.history.find((v) => v.version === "v41")).toMatchObject({
      points: 2,
      total: 3,
    });
    expect(s.balance).toBe(3);
    expect(s.lifetime).toBe(5);
    expect(s.previous).toEqual([{ id: "2026-Q4", points: 2 }]);
    expect(JSON.stringify(old)).toBe(original);
    expect(seasonV42(oldDay).maximum).toBe(199);
  });
  it("streak combines completed days across versions and month boundary", () => {
    const a = complete(0),
      b = {
        ...complete(5),
        id: "22222222-2222-4222-8222-222222222222",
        day: "2027-01-02",
      } as AttemptV42;
    const s = summaryV42(
      { version: 3, attempts: [a, b] },
      emptyChallengeV41,
      "2027-01-03",
    );
    expect(s.streak).toBe(2);
  });
});
