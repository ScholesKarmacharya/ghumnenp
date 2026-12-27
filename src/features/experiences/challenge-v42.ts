import { z } from "zod";
import { validDate } from "@/features/search/query";
import { bankVersionV42 } from "./quiz-bank-v42";
import { selectV42, type QuizKind } from "./quiz-selection-v42";
import {
  periodKey,
  periodEnd,
  seasonFor as legacySeason,
  pointsLedger,
  type ChallengeV41,
} from "./challenge-v41";
export const activationDay = "2027-01-01";
export const rulesV42 = {
  daily: { questions: 5, seconds: 5, maxGp: 3 },
  monthly: { questions: 10, seconds: 10, maxGp: 5 },
} as const;
export const activeV42 = (day: string) =>
  validDate(day) && day >= activationDay;
export const nepalDayAt = (now: number) =>
  Number.isFinite(now) && Math.abs(now + 345 * 60000) <= 8640000000000000
    ? new Date(now + 345 * 60000).toISOString().slice(0, 10)
    : "invalid";
export const scoreV42 = (n: number, kind: QuizKind = "daily") =>
  Number.isInteger(n) && n >= 0 && n <= rulesV42[kind].questions
    ? kind === "monthly"
      ? Math.max(0, n - 5)
      : Math.max(0, n - 2)
    : 0;
export type AttemptV42 = {
  id: string;
  kind: QuizKind;
  day: string;
  scoringVersion: "v42";
  bankVersion: typeof bankVersionV42;
  answers: (number | null)[];
  deadline: number;
  startedAt: number;
  completedAt: number | null;
  earnedGp: number | null;
};
export function questionsV42(a: Pick<AttemptV42, "day" | "kind">) {
  return selectV42(a.day, a.kind);
}
export const correctV42 = (a: AttemptV42) => {
  const questions = questionsV42(a);
  return a.answers.reduce<number>(
    (n, v, i) => n + Number(v === questions[i]?.answer),
    0,
  );
};
const timestamp = z.number().int().nonnegative().max(8640000000000000);
export const attemptV42Schema = z
  .object({
    id: z.string().uuid(),
    kind: z.enum(["daily", "monthly"]),
    day: z.string().refine(validDate),
    scoringVersion: z.literal("v42"),
    bankVersion: z.literal(bankVersionV42),
    answers: z
      .array(z.union([z.number().int().min(0).max(3), z.null()]))
      .max(10),
    deadline: timestamp,
    startedAt: timestamp,
    completedAt: timestamp.nullable(),
    earnedGp: z.number().int().min(0).max(5).nullable(),
  })
  .strict()
  .refine(
    (a) =>
      activeV42(a.day) &&
      nepalDayAt(a.startedAt) === a.day &&
      a.deadline >= a.startedAt &&
      a.deadline <= periodEnd(a.day, a.kind) &&
      a.answers.length <= rulesV42[a.kind].questions &&
      a.answers.every(
        (answer, index) =>
          answer === null || answer < questionsV42(a)[index]!.options.length,
      ) &&
      (a.completedAt === null) ===
        a.answers.length < rulesV42[a.kind].questions &&
      (a.completedAt === null
        ? a.earnedGp === null
        : a.completedAt >= a.startedAt &&
          a.completedAt <= a.deadline &&
          a.earnedGp === scoreV42(correctV42(a), a.kind)),
    "Invalid versioned attempt",
  );
export const challengeV42Schema = z
  .object({
    version: z.literal(3),
    attempts: z.array(attemptV42Schema).max(1200),
  })
  .strict()
  .refine(
    (c) =>
      new Set(c.attempts.map((a) => a.id)).size === c.attempts.length &&
      new Set(c.attempts.map((a) => a.kind + periodKey(a.day, a.kind))).size ===
        c.attempts.length,
    "Duplicate period or identifier",
  );
export type ChallengeV42 = z.infer<typeof challengeV42Schema>;
export const emptyV42: ChallengeV42 = { version: 3, attempts: [] };
export function beginV42(
  c: ChallengeV42,
  day: string,
  now: number,
  id: string,
  kind: QuizKind = "daily",
  legacy?: ChallengeV41,
): ChallengeV42 {
  if (
    !activeV42(day) ||
    !Number.isSafeInteger(now) ||
    now < 0 ||
    now > 8640000000000000 - 345 * 60000 ||
    nepalDayAt(now) !== day ||
    !z.string().uuid().safeParse(id).success ||
    c.attempts.length >= 1200 ||
    c.attempts.some(
      (a) =>
        a.id === id ||
        (a.kind === kind && periodKey(a.day, kind) === periodKey(day, kind)),
    ) ||
    legacy?.attempts.some(
      (a) => a.kind === kind && periodKey(a.day, kind) === periodKey(day, kind),
    )
  )
    return c;
  return {
    ...c,
    attempts: [
      ...c.attempts,
      {
        id,
        kind,
        day,
        scoringVersion: "v42",
        bankVersion: bankVersionV42,
        answers: [],
        startedAt: now,
        deadline: Math.min(
          now + rulesV42[kind].seconds * 1000,
          periodEnd(day, kind),
        ),
        completedAt: null,
        earnedGp: null,
      },
    ],
  };
}
function finish(
  a: AttemptV42,
  answers: (number | null)[],
  deadline: number,
  now: number,
): AttemptV42 {
  const complete = answers.length === rulesV42[a.kind].questions,
    next = {
      ...a,
      answers,
      deadline,
      completedAt: complete ? Math.min(now, deadline) : null,
    };
  return {
    ...next,
    earnedGp: complete ? scoreV42(correctV42(next), a.kind) : null,
  };
}
export function expireV42(a: AttemptV42, now: number): AttemptV42 {
  let next = a;
  while (next.completedAt === null && now >= next.deadline)
    next = finish(
      next,
      [...next.answers, null],
      Math.min(
        next.deadline + rulesV42[a.kind].seconds * 1000,
        periodEnd(a.day, a.kind),
      ),
      next.deadline,
    );
  return next;
}
export function answerV42(
  a: AttemptV42,
  index: number,
  choice: number,
  now: number,
): AttemptV42 {
  if (
    a.completedAt !== null ||
    index !== a.answers.length ||
    !Number.isInteger(choice) ||
    choice < 0 ||
    choice >= questionsV42(a)[index]!.options.length ||
    now < a.startedAt
  )
    return a;
  if (now >= a.deadline) return expireV42(a, now);
  return finish(
    a,
    [...a.answers, choice],
    Math.min(now + rulesV42[a.kind].seconds * 1000, periodEnd(a.day, a.kind)),
    now,
  );
}
export function seasonV42(day: string) {
  const old = legacySeason(day);
  return {
    ...old,
    maximum: old.days * (activeV42(old.start) ? 3 : 2) + 15,
    version: activeV42(old.start) ? "v42" : "v41",
  };
}
export const milestonesV42 = [
  { points: 230, tier: 3 },
  { points: 255, tier: 2 },
  { points: 275, tier: 1 },
] as const;
export function tierV42(points: number) {
  return (
    [...milestonesV42].reverse().find((r) => points >= r.points)?.tier ?? 0
  );
}
export function summaryV42(c: ChallengeV42, old: ChallengeV41, day: string) {
  const history = [
    ...pointsLedger(old).map((h) => ({
      ...h,
      version: "v41" as const,
      total: h.kind === "daily" ? 3 : 10,
    })),
    ...c.attempts
      .filter((a) => a.completedAt !== null)
      .map((a) => ({
        id: "v42:" + a.id,
        day: a.day,
        kind: a.kind,
        correct: correctV42(a),
        points: a.earnedGp!,
        reason:
          a.kind === "daily" ? "Daily Challenge" : "Monthly Grand Challenge",
        source: "local-demonstration" as const,
        version: "v42" as const,
        total: rulesV42[a.kind].questions,
      })),
  ].sort((a, b) => b.day.localeCompare(a.day) || a.id.localeCompare(b.id));
  const season = seasonV42(day),
    current = history.filter(
      (h) => h.day >= season.start && h.day < season.endExclusive,
    ),
    balance = current.reduce((n, h) => n + h.points, 0),
    days = new Set(history.filter((h) => h.kind === "daily").map((h) => h.day));
  let d = day,
    streak = 0;
  const previous = (v: string) =>
    new Date(Date.parse(v + "T00:00:00Z") - 86400000)
      .toISOString()
      .slice(0, 10);
  if (!days.has(d)) d = previous(d);
  while (days.has(d)) {
    streak++;
    d = previous(d);
  }
  return {
    history,
    season,
    balance,
    lifetime: history.reduce((n, h) => n + h.points, 0),
    streak,
    today:
      history.find((h) => h.day === day && h.kind === "daily")?.points ?? 0,
    completed: current.filter((h) => h.kind === "daily").length,
    tier: season.version === "v42" ? tierV42(balance) : 0,
    previous: [...new Set(history.map((h) => seasonV42(h.day).id))]
      .filter((id) => id !== season.id)
      .map((id) => ({
        id,
        points: history
          .filter((h) => seasonV42(h.day).id === id)
          .reduce((n, h) => n + h.points, 0),
      })),
  };
}
// Contracts only: no hosted endpoints, answers, credentials or reward promises.
export interface ChallengeAuthorityV42 {
  prepare(input: { kind: QuizKind }): Promise<{
    ticket: string;
    expiresAt: string;
    mediaAssets: readonly { url: string; credit: string; license: string }[];
  }>;
  start(input: {
    kind: QuizKind;
    idempotencyKey: string;
    preparedTicket: string;
  }): Promise<{
    attemptId: string;
    scoringVersion: string;
    bankVersion: string;
    serverNow: string;
    deadline: string;
    question: {
      id: string;
      prompt: string;
      options: readonly string[];
      media?: { url: string; credit: string };
    };
  }>;
  answer(input: {
    attemptId: string;
    questionId: string;
    choice: number | null;
    idempotencyKey: string;
  }): Promise<{ accepted: boolean; nextDeadline: string | null }>;
  settle(attemptId: string): Promise<{
    correct: number;
    gp: number;
    awardTransactionId: string;
    seasonId: string;
  }>;
  sync(): Promise<{
    attempts: readonly {
      id: string;
      status: "active" | "complete" | "expired";
    }[];
    serverNow: string;
  }>;
  rankings(period: { kind: "season" | "month"; id: string }): Promise<{
    entries: readonly { rank: number; gp: number }[];
    ownRank: number | null;
  }>;
}
export interface RewardPoolV42 {
  id: string;
  seasonId: string;
  tier: 1 | 2 | 3;
  quantity: number | null;
  sponsorAgencyId: string | null;
  commercialStatus: "unapproved" | "approved" | "exhausted";
  eligibilityVersion: string;
  highestOnly: true;
}
