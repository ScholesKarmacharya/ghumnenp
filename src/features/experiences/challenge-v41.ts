import { z } from "zod";
import { validDate } from "@/features/search/query";
import {
  bankVersion,
  questionSets,
  dailySet,
  monthlyQuestions,
} from "./quiz-bank";
export const challengeRules = {
  daily: { questions: 3, seconds: 5, maxGp: 2 },
  monthly: { questions: 10, seconds: 10, maxGp: 5 },
} as const;
export type ChallengeKind = keyof typeof challengeRules;
export function periodKey(day: string, kind: ChallengeKind) {
  return kind === "monthly" ? day.slice(0, 7) : day;
}
const ordinal = (day: string) =>
  Math.floor(Date.parse(day + "T00:00:00Z") / 86400000);
export function periodEnd(day: string, kind: ChallengeKind) {
  const [y, m, d] = day.split("-").map(Number);
  return (
    Date.UTC(
      y!,
      kind === "monthly" ? m! : m! - 1,
      kind === "monthly" ? 1 : d! + 1,
    ) -
    345 * 60000
  );
}
export function nextChallengeDate(day: string, kind: ChallengeKind) {
  return new Date(periodEnd(day, kind) + 345 * 60000)
    .toISOString()
    .slice(0, 10);
}
export const newAttemptSchema = z
  .object({
    id: z.string().uuid(),
    kind: z.enum(["daily", "monthly"]),
    day: z.string().refine(validDate),
    bankVersion: z.literal(bankVersion),
    set: z
      .number()
      .int()
      .min(0)
      .max(questionSets.length - 1),
    answers: z
      .array(z.union([z.number().int().min(0).max(3), z.null()]))
      .max(10),
    deadline: z.number().int().nonnegative().max(8640000000000000),
    completedAt: z
      .number()
      .int()
      .nonnegative()
      .max(8640000000000000)
      .nullable(),
  })
  .strict()
  .refine(
    (a) =>
      (a.answers.length === challengeRules[a.kind].questions) ===
        (a.completedAt !== null) &&
      a.answers.length <= challengeRules[a.kind].questions &&
      a.set === dailySet(a.day) &&
      a.deadline <= periodEnd(a.day, a.kind),
    "Invalid challenge attempt.",
  );
export type LearningAttempt = z.infer<typeof newAttemptSchema>;
export const challengeV41Schema = z
  .object({
    version: z.literal(2),
    attempts: z.array(newAttemptSchema).max(2000),
  })
  .strict()
  .refine(
    (c) =>
      new Set(c.attempts.map((a) => a.kind + ":" + periodKey(a.day, a.kind)))
        .size === c.attempts.length &&
      new Set(c.attempts.map((a) => a.id)).size === c.attempts.length,
    "Duplicate attempt identifiers or periods.",
  );
export type ChallengeV41 = z.infer<typeof challengeV41Schema>;
export const emptyChallengeV41: ChallengeV41 = { version: 2, attempts: [] };
export const questionsFor = (a: LearningAttempt) =>
  a.kind === "monthly"
    ? monthlyQuestions(a.day.slice(0, 7))
    : questionSets[a.set]!;
export function beginChallenge(
  c: ChallengeV41,
  day: string,
  now: number,
  id: string,
  kind: ChallengeKind = "daily",
): ChallengeV41 {
  if (
    !validDate(day) ||
    !z.string().uuid().safeParse(id).success ||
    !Number.isSafeInteger(now) ||
    now < 0 ||
    c.attempts.length >= 2000 ||
    c.attempts.some(
      (a) => a.kind === kind && periodKey(a.day, kind) === periodKey(day, kind),
    )
  )
    return c;
  const deadline = Math.min(
    now + challengeRules[kind].seconds * 1000,
    periodEnd(day, kind),
  );
  return {
    ...c,
    attempts: [
      ...c.attempts,
      {
        id,
        kind,
        day,
        bankVersion,
        set: dailySet(day),
        answers: [],
        deadline,
        completedAt: null,
      },
    ],
  };
}
export function expireChallenge(
  a: LearningAttempt,
  now: number,
): LearningAttempt {
  let next = a;
  const rule = challengeRules[a.kind];
  while (next.answers.length < rule.questions && now >= next.deadline) {
    const answers = [...next.answers, null];
    next = {
      ...next,
      answers,
      deadline: Math.min(
        next.deadline + rule.seconds * 1000,
        periodEnd(a.day, a.kind),
      ),
      completedAt:
        answers.length === rule.questions ? Math.min(now, next.deadline) : null,
    };
  }
  return next;
}
export function answerChallenge(
  a: LearningAttempt,
  index: number,
  selected: number,
  now: number,
): LearningAttempt {
  if (
    a.completedAt !== null ||
    index !== a.answers.length ||
    !Number.isInteger(selected) ||
    selected < 0 ||
    selected > 3
  )
    return a;
  if (now >= a.deadline) return expireChallenge(a, now);
  const answers = [...a.answers, selected];
  return {
    ...a,
    answers,
    deadline: Math.min(
      now + challengeRules[a.kind].seconds * 1000,
      periodEnd(a.day, a.kind),
    ),
    completedAt:
      answers.length === challengeRules[a.kind].questions ? now : null,
  };
}
export const countCorrect = (a: LearningAttempt) =>
  a.answers.reduce<number>(
    (n, answer, i) => n + Number(answer === questionsFor(a)[i]?.answer),
    0,
  );
export function gpFor(correct: number, kind: ChallengeKind = "daily") {
  if (
    !Number.isInteger(correct) ||
    correct < 0 ||
    correct > challengeRules[kind].questions
  )
    return 0;
  return kind === "daily"
    ? correct === 3
      ? 2
      : correct === 2
        ? 1
        : 0
    : Math.max(0, correct - 5);
}
export function secondsRemaining(a: LearningAttempt, now: number) {
  return Math.min(
    challengeRules[a.kind].seconds,
    Math.max(0, Math.ceil((a.deadline - now) / 1000)),
  );
}
export type DemoLedgerEntry = {
  id: string;
  day: string;
  kind: ChallengeKind;
  correct: number;
  points: number;
  reason: string;
  source: "local-demonstration";
};
export function pointsLedger(c: ChallengeV41): DemoLedgerEntry[] {
  return c.attempts
    .filter((a) => a.completedAt !== null)
    .map((a) => ({
      id: `v41:${a.kind}:${periodKey(a.day, a.kind)}`,
      day: a.day,
      kind: a.kind,
      correct: countCorrect(a),
      points: gpFor(countCorrect(a), a.kind),
      reason:
        a.kind === "daily" ? "Daily Challenge" : "Monthly Grand Challenge",
      source: "local-demonstration" as const,
    }))
    .sort((a, b) => b.day.localeCompare(a.day) || a.id.localeCompare(b.id));
}
export const seasonSchedule = {
  startMonths: [1, 4, 7, 10],
  months: 3,
  highestOnly: true,
} as const;
export function seasonFor(day: string) {
  const [y, m] = day.split("-").map(Number);
  const startMonth = [...seasonSchedule.startMonths]
    .reverse()
    .find((v) => v <= m!)!;
  const start = `${y}-${String(startMonth).padStart(2, "0")}-01`,
    endExclusive = new Date(
      Date.UTC(y!, startMonth - 1 + seasonSchedule.months, 1),
    )
      .toISOString()
      .slice(0, 10),
    end = new Date(Date.parse(endExclusive + "T00:00:00Z") - 86400000)
      .toISOString()
      .slice(0, 10);
  const days = ordinal(endExclusive) - ordinal(start);
  return {
    id: `${y}-Q${Math.floor((startMonth - 1) / 3) + 1}`,
    start,
    end,
    endExclusive,
    days,
    maximum: days * 2 + seasonSchedule.months * 5,
    remainingDays: Math.max(0, ordinal(endExclusive) - ordinal(day)),
  };
}
export const rewardLevels = [150, 165, 180] as const;
export function rewardLevel(points: number) {
  return points >= 180 ? 3 : points >= 165 ? 2 : points >= 150 ? 1 : 0;
}
export function learningSummary(c: ChallengeV41, today: string) {
  const history = pointsLedger(c),
    season = seasonFor(today),
    current = history.filter(
      (h) => h.day >= season.start && h.day <= season.end,
    );
  const days = new Set(
    history.filter((h) => h.kind === "daily").map((h) => h.day),
  );
  let d = today;
  if (!days.has(d))
    d = new Date(Date.parse(d + "T00:00:00Z") - 86400000)
      .toISOString()
      .slice(0, 10);
  let streak = 0;
  while (days.has(d)) {
    streak++;
    d = new Date(Date.parse(d + "T00:00:00Z") - 86400000)
      .toISOString()
      .slice(0, 10);
  }
  const lifetime = history.reduce((n, h) => n + h.points, 0),
    balance = current.reduce((n, h) => n + h.points, 0);
  const previous = [...new Set(history.map((h) => seasonFor(h.day).id))]
    .filter((id) => id !== season.id)
    .map((id) => ({
      id,
      points: history
        .filter((h) => seasonFor(h.day).id === id)
        .reduce((n, h) => n + h.points, 0),
    }));
  return {
    season,
    history,
    balance,
    lifetime,
    streak,
    previous,
    daily: history
      .filter((h) => h.kind === "daily")
      .reduce((n, h) => n + h.points, 0),
    monthly: history
      .filter((h) => h.kind === "monthly")
      .reduce((n, h) => n + h.points, 0),
    today:
      history.find((h) => h.kind === "daily" && h.day === today)?.points ?? 0,
    level: rewardLevel(balance),
  };
}
export function anonymousRanking(points: readonly number[]) {
  return [...points]
    .filter((p) => Number.isSafeInteger(p) && p >= 0)
    .sort((a, b) => b - a)
    .map((points, i, all) => ({ rank: all.indexOf(points) + 1, points }));
}
// Future ports contain no backend implementation or alternate database schema.
export interface FutureChallengeAuthority {
  start(kind: ChallengeKind): Promise<{
    attemptId: string;
    deadline: string;
    questions: readonly {
      id: string;
      prompt: string;
      options: readonly string[];
    }[];
  }>;
  submit(
    attemptId: string,
    questionId: string,
    choice: number,
  ): Promise<{ accepted: boolean }>;
}
