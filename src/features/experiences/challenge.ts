import { z } from "zod";
import { validDate } from "@/features/search/query";
import { questionSets, dailySet } from "./questions";
const answer = z.union([z.number().int().min(0).max(3), z.null()]);
export const attemptSchema = z
  .object({
    id: z.string().uuid(),
    day: z.string().refine(validDate),
    set: z
      .number()
      .int()
      .min(0)
      .max(questionSets.length - 1),
    answers: z.array(answer).max(5),
    deadline: z.number().int().nonnegative().max(8640000000000000),
    completedAt: z.number().int().nonnegative().nullable(),
  })
  .strict()
  .refine(
    (a) =>
      (a.answers.length === 5) === (a.completedAt !== null) &&
      a.set === dailySet(a.day),
    "Invalid attempt state.",
  );
export type DailyAttempt = z.infer<typeof attemptSchema>;
export const challengeSchema = z
  .object({ version: z.literal(1), attempts: z.array(attemptSchema).max(366) })
  .strict()
  .refine(
    (c) => new Set(c.attempts.map((a) => a.day)).size === c.attempts.length,
    "Duplicate daily attempts.",
  );
export type ChallengeRecords = z.infer<typeof challengeSchema>;
export const emptyChallenge: ChallengeRecords = { version: 1, attempts: [] };
export function startAttempt(
  c: ChallengeRecords,
  day: string,
  now: number,
  id: string,
): ChallengeRecords {
  if (
    !validDate(day) ||
    c.attempts.some((a) => a.day === day) ||
    !z.string().uuid().safeParse(id).success
  )
    return c;
  return {
    version: 1,
    attempts: [
      ...c.attempts.slice(-365),
      {
        id,
        day,
        set: dailySet(day),
        answers: [],
        deadline: now + 10000,
        completedAt: null,
      },
    ],
  };
}
// Absolute deadlines survive refresh. Catch up elapsed questions without granting
// free time on reload. No server authority or anti-cheat claim is made.
export function expireAttempt(a: DailyAttempt, now: number): DailyAttempt {
  let next = a;
  while (next.answers.length < 5 && now >= next.deadline) {
    const answers = [...next.answers, null];
    next = {
      ...next,
      answers,
      deadline: next.deadline + 10000,
      completedAt: answers.length === 5 ? now : null,
    };
  }
  return next;
}
export function answerAttempt(
  a: DailyAttempt,
  question: number,
  selected: number,
  now: number,
): DailyAttempt {
  if (
    a.completedAt !== null ||
    question !== a.answers.length ||
    !Number.isInteger(selected) ||
    selected < 0 ||
    selected > 3
  )
    return a;
  if (now >= a.deadline) return expireAttempt(a, now);
  const answers = [...a.answers, selected];
  return {
    ...a,
    answers,
    deadline: now + 10000,
    completedAt: answers.length === 5 ? now : null,
  };
}
export function correctCount(a: DailyAttempt) {
  return a.answers.reduce<number>(
    (n, selected, i) =>
      n + Number(selected === questionSets[a.set]?.[i]?.answer),
    0,
  );
}
export function pointsFor(correct: number) {
  return correct === 5 ? 3 : correct === 4 ? 2 : 0;
}
export function countdownSeconds(deadline: number, now: number) {
  return Math.min(10, Math.max(0, Math.ceil((deadline - now) / 1000)));
}
export function pointsHistory(c: ChallengeRecords) {
  return c.attempts
    .filter((a) => a.completedAt !== null)
    .map((a) => ({
      day: a.day,
      correct: correctCount(a),
      points: pointsFor(correctCount(a)),
      id: a.id,
    }))
    .sort((a, b) => b.day.localeCompare(a.day));
}
export function challengeSummary(c: ChallengeRecords, today: string) {
  const history = pointsHistory(c);
  let day = today;
  if (!history.some((a) => a.day === day)) day = previousDay(day);
  let streak = 0;
  while (history.some((a) => a.day === day)) {
    streak++;
    day = previousDay(day);
  }
  return {
    balance: history.reduce((sum, a) => sum + a.points, 0),
    streak,
    history,
    today: history.find((a) => a.day === today)?.points ?? 0,
  };
}
function previousDay(day: string) {
  return new Date(Date.parse(`${day}T00:00:00Z`) - 86400000)
    .toISOString()
    .slice(0, 10);
}
