"use client";
import Link from "next/link";
import Image from "next/image";
import photographs from "../../../public/images/discovery/photography.json";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { T } from "@/components/discovery/locale";
import { PhotoCredit } from "@/components/discovery/editorial-photo";
import {
  challengeV41Schema,
  emptyChallengeV41,
  challengeRules,
  beginChallenge,
  answerChallenge,
  expireChallenge,
  countCorrect,
  gpFor,
  questionsFor,
  learningSummary,
  periodKey,
  secondsRemaining,
  nextChallengeDate,
  rewardLevels,
  rewardLevel,
  anonymousRanking,
  type ChallengeKind,
  type LearningAttempt,
} from "@/features/experiences/challenge-v41";
import {
  questionSets,
  dailySet,
  monthlyQuestions,
} from "@/features/experiences/quiz-bank";
import { localKeys, useLocalRecords } from "./local-store";
import { useNepalDay } from "./nepal-day";
import {
  ExperienceHeading,
  LocalNotice,
  LocalFeedback,
  Stat,
  ResetLocal,
  ExperienceTabs,
} from "./shared";
import { ExperienceDialog } from "./experience-dialog";
import styles from "./passport-challenge.module.css";
export function useChallenge() {
  const store = useLocalRecords(
    localKeys.challengeV41,
    challengeV41Schema,
    emptyChallengeV41,
  );
  useEffect(() => {
    if (
      !store.ready ||
      store.error ||
      !store.data.attempts.some((a) => a.completedAt === null)
    )
      return;
    const settle = () => {
      const time = Date.now();
      if (
        !store.data.attempts.some(
          (a) => a.completedAt === null && time >= a.deadline,
        )
      )
        return;
      void store.exclusive((c) => ({
        ...c,
        attempts: c.attempts.map((a) => expireChallenge(a, time)),
      }));
    };
    settle();
    const timer = window.setInterval(settle, 1000);
    document.addEventListener("visibilitychange", settle);
    window.addEventListener("pageshow", settle);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", settle);
      window.removeEventListener("pageshow", settle);
    };
  }, [store]);
  return store;
}
const challengeLinks = [
  ["/challenge", "Daily Challenge"],
  ["/challenge/monthly", "Monthly Grand Challenge"],
  ["/challenge/rewards", "Ghumne Points"],
  ["/challenge/leaderboard", "Rankings"],
] as const;
function ChallengeNotice() {
  return (
    <LocalNotice>
      Learning demonstration · GP has no cash value, transfer or redemption.
      Local attempts and points are resettable, not account-synced or reward
      authorization.
    </LocalNotice>
  );
}
function PreparingChallenge({ title }: { title: string }) {
  return (
    <div className="space-y-6">
      <ExperienceHeading
        name="Challenge"
        title={title}
        description="Your device-local learning demonstration. No live rewards or rankings."
      />
      <p role="status">Preparing Nepal dates and local points…</p>
    </div>
  );
}
export function ChallengeHome() {
  const store = useChallenge(),
    today = useNepalDay(),
    summary = learningSummary(store.data, today);
  const daily = store.data.attempts.find(
      (a) => a.kind === "daily" && a.day === today,
    ),
    monthly = store.data.attempts.find(
      (a) =>
        a.kind === "monthly" &&
        periodKey(a.day, "monthly") === today.slice(0, 7),
    );
  if (!store.ready)
    return <PreparingChallenge title="Three questions. A little more Nepal." />;
  return (
    <div className="space-y-8">
      <ExperienceHeading
        name="Challenge"
        title="Three questions. A little more Nepal."
        description="A short daily pause for places, culture and the journeys still to come."
      />
      <ExperienceTabs active="/challenge" links={challengeLinks} />
      <ChallengeNotice />
      <LocalFeedback {...store} />
      <section className="grid grid-cols-1 overflow-hidden rounded-card border border-border bg-surface md:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5 p-5 sm:p-8">
          <p className="text-sm font-semibold text-muted">
            TODAY · {today} · ASIA/KATHMANDU
          </p>
          <h2 className="font-display text-section text-primary">
            <T>{"Today's challenge"}</T>
          </h2>
          <p className="max-w-reading text-muted">
            Three short questions about Nepal. One local points attempt per day,
            with a new challenge at Nepal midnight.
          </p>
          <ul className="grid grid-cols-1 gap-4 border-y border-border py-5 sm:grid-cols-3">
            <li>
              <strong className="block text-xl text-primary">
                3 questions
              </strong>
              Four choices each
            </li>
            <li>
              <strong className="block text-xl text-primary">5 seconds</strong>
              Per question · up to 15 seconds
            </li>
            <li>
              <strong className="block text-xl text-primary">2 GP</strong>
              Maximum daily demonstration points
            </li>
          </ul>
          <p className="text-sm text-muted">
            3/3 earns 2 GP · 2/3 earns 1 GP · 0–1/3 earns 0 GP. Unanswered
            questions count as incorrect.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              className="home-action bg-primary text-white"
              href={
                daily?.completedAt !== null && daily
                  ? "/challenge/result"
                  : "/challenge/play"
              }
            >
              {daily?.completedAt !== null && daily
                ? "View today's result"
                : daily
                  ? "Resume today's challenge"
                  : "Play today's challenge"}
            </Link>
            <Link
              className="home-action border border-border-strong"
              href="/challenge/play?practice=1"
            >
              Untimed practice
            </Link>
          </div>
          <p className="text-sm text-muted">
            Practice is untimed and earns no points. Learning questions are a
            source-reviewed public demonstration, not a secure Production answer
            bank.
          </p>
        </div>
        <aside className="space-y-6 bg-home-inset p-5 sm:p-8">
          <Stat
            label="Current season GP"
            value={summary.balance}
            detail={summary.season.id}
          />
          <Stat
            label="Lifetime earned GP"
            value={summary.lifetime}
            detail="V4.1 demonstration records"
          />
          <Stat label="Participation streak" value={`${summary.streak} days`} />
          <Link className="home-text-link" href="/challenge/rewards">
            View points and milestones →
          </Link>
        </aside>
      </section>
      <section className="flex flex-col justify-between gap-5 rounded-card border border-border bg-home-inset p-5 sm:p-8 md:flex-row">
        <div>
          <p className="text-sm text-muted">
            {today.slice(0, 7)} · ONE LOCAL ATTEMPT
          </p>
          <h2 className="mt-2 font-display text-heading text-primary">
            Monthly Grand Challenge
          </h2>
          <p className="mt-3 max-w-reading text-muted">
            Ten questions. Ten seconds each. A deeper look at Nepal, with up to
            5 demonstration GP.
          </p>
          <p className="mt-2 text-sm text-muted">
            10/10: 5 GP · 9: 4 GP · 8: 3 GP · 7: 2 GP · 6: 1 GP · 5 or fewer: 0
            GP.
          </p>
        </div>
        <Link
          className="home-action self-start bg-primary text-white"
          href="/challenge/monthly"
        >
          {monthly?.completedAt !== null && monthly
            ? "View monthly result"
            : monthly
              ? "Resume monthly challenge"
              : "Open monthly challenge"}
        </Link>
      </section>
      <RecentHistory />
      <ResetLocal
        label="V4.1 daily/monthly attempts and derived demonstration points (earlier V4 records remain)"
        onReset={store.reset}
      />
    </div>
  );
}
function RecentHistory() {
  const store = useChallenge(),
    today = useNepalDay(),
    s = learningSummary(store.data, today);
  return (
    <section className="space-y-4">
      <h2 className="font-display text-heading text-primary">
        Recent performance
      </h2>
      {!s.history.length ? (
        <p className="rounded-control border border-dashed border-border-strong p-5 text-muted">
          Your V4.1 learning history begins after a completed challenge.
        </p>
      ) : (
        <ul className="divide-y divide-border rounded-card border border-border bg-surface px-5">
          {s.history.slice(0, 10).map((h) => (
            <li
              key={h.id}
              className="flex flex-wrap justify-between gap-3 py-4 text-sm"
            >
              <span>
                <time>{h.day}</time> · {h.reason}
              </span>
              <span>
                {h.correct}/{challengeRules[h.kind].questions} correct
              </span>
              <strong>{h.points} GP</strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
export function ChallengePlay({
  practice,
  kind = "daily",
}: {
  practice: boolean;
  kind?: ChallengeKind;
}) {
  const store = useChallenge(),
    today = useNepalDay();
  const [now, setNow] = useState(() => Date.now()),
    [practiceDay, setPracticeDay] = useState<string | null>(null),
    [practiceAnswers, setPracticeAnswers] = useState<(number | null)[]>([]),
    [busy, setBusy] = useState(false),
    [feedback, setFeedback] = useState("");
  const locked = useRef(false),
    heading = useRef<HTMLHeadingElement>(null);
  const attempt = store.data.attempts.find(
    (a) => a.kind === kind && periodKey(a.day, kind) === periodKey(today, kind),
  );
  const rule = challengeRules[kind],
    questions = attempt
      ? questionsFor(attempt)
      : kind === "daily"
        ? questionSets[dailySet(practiceDay ?? today)]!
        : monthlyQuestions(today.slice(0, 7));
  const answers = practice ? practiceAnswers : (attempt?.answers ?? []),
    index = answers.length,
    done = index === rule.questions;
  useEffect(() => {
    const tick = () => setNow(Date.now());
    const timer = window.setInterval(tick, 100);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("pageshow", tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("pageshow", tick);
    };
  }, []);
  useEffect(() => {
    if (
      practice ||
      !store.ready ||
      store.error ||
      locked.current ||
      !store.data.attempts.some(
        (a) => a.completedAt === null && now >= a.deadline,
      )
    )
      return;
    void store.exclusive((c) => ({
      ...c,
      attempts: c.attempts.map((a) => expireChallenge(a, Date.now())),
    }));
  }, [now, practice, store]);
  useEffect(() => {
    if (
      (practice || !!attempt) &&
      !done &&
      !document.hidden &&
      !document.activeElement?.closest("[data-site-header],nav")
    )
      heading.current?.focus();
  }, [index, done, attempt, practice]);
  async function start() {
    if (locked.current) return;
    if (store.data.attempts.length >= 2000) {
      setFeedback(
        "The local challenge record limit was reached. Earlier records were preserved.",
      );
      return;
    }
    locked.current = true;
    setBusy(true);
    await store.exclusive((c) =>
      beginChallenge(c, today, Date.now(), crypto.randomUUID(), kind),
    );
    locked.current = false;
    setBusy(false);
  }
  async function handleAnswer(selected: number) {
    if (locked.current || done || store.error) return;
    locked.current = true;
    setBusy(true);
    if (practice) {
      if (!practiceDay) setPracticeDay(today);
      setPracticeAnswers((a) => (a.length === index ? [...a, selected] : a));
    } else if (attempt) {
      let expired = false;
      await store.exclusive((c) => ({
        ...c,
        attempts: c.attempts.map((a) => {
          if (a.id !== attempt.id) return a;
          const next = answerChallenge(a, index, selected, Date.now());
          expired = next.answers[index] === null;
          return next;
        }),
      }));
      setFeedback(
        expired
          ? "Time elapsed. The unanswered question counts as incorrect."
          : "Answer recorded. You cannot change it.",
      );
    }
    locked.current = false;
    setBusy(false);
  }
  if (!store.ready) return <p role="status">Preparing your learning record…</p>;
  if (store.error)
    return (
      <>
        <LocalFeedback {...store} />
        <Link href="/challenge" className="home-text-link">
          Return to Challenge
        </Link>
      </>
    );
  const correct = answers.reduce<number>(
    (n, a, i) => n + Number(a === questions[i]?.answer),
    0,
  );
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <ExperienceHeading
        name="Challenge"
        title={
          practice
            ? "A little practice, at your pace."
            : kind === "monthly"
              ? "Monthly Grand Challenge"
              : "Today's challenge."
        }
        description={
          practice
            ? "No timer, no points. Take the time you need."
            : `${rule.questions} questions · ${rule.seconds} seconds each · one local ${kind} scoring attempt.`
        }
      />
      <ChallengeNotice />
      {!practice && !attempt ? (
        <section className="space-y-5 rounded-card border border-border bg-surface p-5 sm:p-8">
          <h2 className="font-display text-heading">Ready when you are.</h2>
          <p>
            The clock starts only when you select Start. Refreshing or leaving
            the page does not pause the deadline. Answered questions cannot be
            changed.
          </p>
          <Button disabled={busy} onClick={() => void start()}>
            Begin {kind === "monthly" ? "monthly challenge" : "daily challenge"}
          </Button>
          <Link
            className="home-text-link block"
            href="/challenge/play?practice=1"
          >
            Choose untimed practice instead
          </Link>
        </section>
      ) : done ? (
        <ResultPanel
          questions={questions}
          answers={answers}
          correct={correct}
          kind={kind}
          practice={practice}
          attempt={attempt}
        />
      ) : (
        <section
          className="space-y-5 rounded-card border border-border bg-surface p-5 sm:p-8"
          aria-label="Challenge question"
        >
          <div className="flex flex-wrap justify-between gap-3 text-sm">
            <span>
              Question {index + 1} of {rule.questions}
            </span>
            {practice ? (
              <span>Untimed practice · 0 GP</span>
            ) : (
              <span role="timer" aria-live="off">
                {secondsRemaining(attempt!, now)} seconds remaining
              </span>
            )}
          </div>
          {!practice && (
            <progress
              className="h-2 w-full accent-primary"
              max={rule.seconds}
              value={secondsRemaining(attempt!, now)}
              aria-label="Question time remaining"
            />
          )}
          <p className="text-sm text-muted">{questions[index]!.category}</p>
          <h2
            id="question-heading"
            ref={heading}
            tabIndex={-1}
            className="font-display text-heading text-primary"
          >
            {questions[index]!.prompt}
          </h2>
          {kind === "monthly" && questions[index]!.photo && (
            <>
              <QuestionPhoto />
              <p className="text-sm text-muted">
                Accessible clue: a lakeside city known for boating beside Phewa
                Lake.
              </p>
              <PhotoCredit slug="pokhara" />
            </>
          )}
          <div
            className="grid grid-cols-1 gap-3"
            role="group"
            aria-label="Answer choices"
          >
            {questions[index]!.options.map((option, i) => (
              <Button
                key={`${index}-${i}`}
                variant="secondary"
                disabled={busy}
                onClick={() => void handleAnswer(i)}
                className="justify-start whitespace-normal text-left"
              >
                <span className="mr-3" aria-hidden="true">
                  {String.fromCharCode(65 + i)}.
                </span>
                {option}
              </Button>
            ))}
          </div>
          <p className="text-sm text-muted">
            {practice
              ? "Practice answers do not create a points entry."
              : "No backtracking. Unanswered questions count as incorrect."}
          </p>
        </section>
      )}
      <p role="status" className="text-sm text-primary">
        {feedback || store.notice}
      </p>
      <Link href="/challenge" className="home-text-link">
        Back to Challenge
      </Link>
    </div>
  );
}
function QuestionPhoto() {
  const [failed, setFailed] = useState(false);
  const photo = photographs.find((p) => p.slug === "pokhara")!;
  return (
    <div
      className={`relative min-h-40 w-full min-w-0 overflow-hidden rounded-control bg-home-inset ${failed ? "" : "aspect-[16/9]"}`}
    >
      {failed ? (
        <p className="grid min-h-40 w-full min-w-0 place-items-center p-5 text-center [overflow-wrap:anywhere]">
          Destination photograph unavailable
        </p>
      ) : (
        <Image
          src={photo.file}
          alt="Small boats on a lake beside wooded slopes"
          fill
          sizes="(max-width:768px) 100vw, 720px"
          className="object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
function celebrationSubscribe(fn: () => void) {
  window.addEventListener("ghumne:celebration", fn);
  return () => window.removeEventListener("ghumne:celebration", fn);
}
function ResultPanel({
  questions,
  answers,
  correct,
  kind,
  practice,
  attempt,
}: {
  questions: ReturnType<typeof questionsFor>;
  answers: readonly (number | null)[];
  correct: number;
  kind: ChallengeKind;
  practice: boolean;
  attempt?: LearningAttempt;
}) {
  const store = useChallenge(),
    today = useNepalDay(),
    s = learningSummary(store.data, today),
    total = challengeRules[kind].questions,
    points = practice ? 0 : gpFor(correct, kind);
  const [locallyClosed, setLocallyClosed] = useState(false);
  const dismissed = useSyncExternalStore(
    celebrationSubscribe,
    () => {
      try {
        return (
          !attempt ||
          sessionStorage.getItem(
            "ghumne.challenge.celebrated." + attempt.id,
          ) === "dismissed"
        );
      } catch {
        return false;
      }
    },
    () => true,
  );
  const celebrate =
    !practice && !!attempt && correct === total && !dismissed && !locallyClosed;
  const resultHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (
      !celebrate &&
      !document.hidden &&
      !document.activeElement?.closest("[data-site-header],nav")
    )
      resultHeading.current?.focus();
  }, [celebrate]);
  function closeCelebration() {
    try {
      if (attempt)
        sessionStorage.setItem(
          "ghumne.challenge.celebrated." + attempt.id,
          "dismissed",
        );
      window.dispatchEvent(new Event("ghumne:celebration"));
    } catch {
      /* UI dismissal never changes scoring. */
    }
    setLocallyClosed(true);
  }
  return (
    <section className="space-y-6" aria-label="Challenge result">
      <div className="rounded-card border border-border bg-home-inset p-5 sm:p-8">
        <p className="text-sm font-semibold text-muted">
          {practice
            ? "UNTIMED PRACTICE COMPLETE"
            : kind === "monthly"
              ? "MONTHLY CHALLENGE COMPLETE"
              : "DAILY CHALLENGE COMPLETE"}
        </p>
        <h2
          id="quiz-result"
          ref={resultHeading}
          tabIndex={-1}
          className="mt-3 font-display text-section text-primary"
        >
          {correct}/{total} correct
        </h2>
        <p className="mt-3 text-lg font-semibold">
          {practice
            ? "0 GP · Practice does not award points"
            : `+${points} GP earned · local demonstration`}
        </p>
        <p className="mt-3 text-muted">
          {correct === total
            ? "A perfect little journey through Nepal."
            : correct >= 2
              ? "A few new places to remember. Keep exploring."
              : "Every question is a place to begin. Come back tomorrow."}
        </p>
        <p className="mt-3 text-sm text-muted">
          V4.1 lifetime balance: {s.lifetime} GP · current season: {s.balance}{" "}
          GP. Local records have no cash value or redemption.
        </p>
        {!practice && (
          <p className="mt-3 text-sm text-muted">
            Next{" "}
            {kind === "monthly" ? "Monthly Grand Challenge" : "daily challenge"}
            :{" "}
            <time
              dateTime={`${nextChallengeDate(attempt?.day ?? today, kind)}T00:00:00+05:45`}
            >
              {nextChallengeDate(attempt?.day ?? today, kind)} at 00:00
              Asia/Kathmandu.
            </time>
          </p>
        )}
      </div>
      <ol className="space-y-4">
        {questions.map((q, i) => (
          <li
            key={q.id}
            className="rounded-control border border-border bg-surface p-5"
          >
            <h3 className="font-semibold">
              {i + 1}. {q.prompt}
            </h3>
            <p className="mt-2 text-sm">
              Your answer:{" "}
              {answers[i] === null
                ? "No answer — timed out"
                : (q.options[answers[i]!] ?? "No answer")}
            </p>
            <p className="mt-2 text-sm font-semibold text-primary">
              Correct answer: {q.options[q.answer]}
            </p>
            <p className="mt-2 text-sm text-muted">{q.explanation}</p>
            <a
              className="home-text-link mt-2 text-sm"
              href={q.source}
              target="_blank"
              rel="noopener noreferrer"
            >
              Read factual source (new tab)
            </a>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3">
        <Link className="home-action bg-primary text-white" href="/discover">
          Continue Exploring
        </Link>
        <Link className="home-text-link" href="/challenge/rewards">
          View Ghumne Points
        </Link>
      </div>
      <ExperienceDialog
        open={celebrate}
        onClose={() => closeCelebration()}
        titleId="perfect-score-title"
      >
        <div className={styles.confetti} aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <svg
          className={styles.trophy}
          viewBox="0 0 64 64"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
        >
          <path d="M20 10h24v18a12 12 0 0 1-24 0ZM20 14H9v7a12 12 0 0 0 13 11M44 14h11v7a12 12 0 0 1-13 11M32 40v12M20 55h24" />
        </svg>
        <h2
          id="perfect-score-title"
          className="mt-4 text-center font-display text-section text-primary"
        >
          Congratulations!
        </h2>
        <p className="mt-3 text-center text-xl">
          Perfect score: {correct}/{total}
        </p>
        <p className="mt-3 text-center text-2xl font-semibold text-primary">
          +{points} GP Earned
        </p>
        <p className="mt-3 text-center text-sm text-muted">
          Current season: {s.balance} GP · lifetime: {s.lifetime} GP.
          Demonstration points only.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link href="/discover" className="home-action bg-primary text-white">
            Continue Exploring
          </Link>
          <Button variant="secondary" onClick={() => closeCelebration()}>
            Review my answers
          </Button>
        </div>
      </ExperienceDialog>
    </section>
  );
}
export function ChallengeResult() {
  const store = useChallenge(),
    today = useNepalDay(),
    attempt = store.data.attempts.find(
      (a) => a.kind === "daily" && a.day === today,
    );
  if (!store.ready) return <p role="status">Loading your result…</p>;
  return attempt?.completedAt !== null && attempt ? (
    <div className="mx-auto max-w-3xl space-y-6">
      <ExperienceHeading
        name="Challenge"
        title="Your daily result."
        description="A record of today?s local learning demonstration."
      />
      <ResultPanel
        attempt={attempt}
        questions={questionsFor(attempt)}
        answers={attempt.answers}
        correct={countCorrect(attempt)}
        kind="daily"
        practice={false}
      />
    </div>
  ) : (
    <div className="space-y-5">
      <h1 className="font-display text-title">No completed challenge today.</h1>
      <Link href="/challenge/play" className="home-text-link">
        Return to today&apos;s challenge
      </Link>
    </div>
  );
}
export function RewardMilestones({ points }: { points: number }) {
  return (
    <section
      className="space-y-4"
      aria-label="Three-month mystery reward milestones"
    >
      <div>
        <h2 className="font-display text-heading text-primary">
          A season of small discoveries.
        </h2>
        <p className="mt-2 text-muted">
          Three mystery milestones. Highest eligible level only. Partner
          details, availability and terms are not confirmed; no prize is
          guaranteed.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {rewardLevels.map((required, i) => (
          <article
            key={required}
            className="space-y-3 rounded-card border border-border bg-surface p-5"
          >
            <svg
              aria-hidden="true"
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="text-primary"
            >
              <path d="M5 14h22v5H5zM7 19v10h18V19M16 14v15M16 14C4 14 6 3 12 7l4 7Zm0 0c12 0 10-11 4-7l-4 7Z" />
            </svg>
            <p className="text-sm font-semibold text-muted">
              LEVEL {i + 1} · {required} GP
            </p>
            <h3 className="font-display text-heading">Mystery Reward</h3>
            <p className="font-semibold text-primary">
              {points >= required ? "Qualification Reached (demo)" : "Locked"}
            </p>
            <progress
              className="h-2 w-full accent-primary"
              aria-label={`Level ${i + 1} qualification progress`}
              max={required}
              value={Math.min(points, required)}
            />
            <p className="text-sm text-muted">
              {Math.max(0, required - points)} GP remaining · season-end review
            </p>
            <p className="text-sm text-muted">
              Reward details will be announced after approval.
            </p>
          </article>
        ))}
      </div>
      <p className="text-sm text-muted">
        Current demonstration qualification:{" "}
        {rewardLevel(points)
          ? `Level ${rewardLevel(points)} (highest only)`
          : "No seasonal level reached"}
        . No redemption, cash value or transfer.
      </p>
    </section>
  );
}
export function ChallengeRewards() {
  const store = useChallenge(),
    today = useNepalDay(),
    s = learningSummary(store.data, today);
  if (!store.ready)
    return <PreparingChallenge title="Small discoveries, collected." />;
  return (
    <div className="space-y-8">
      <ExperienceHeading
        name="Challenge"
        title="Small discoveries, collected."
        description="Your demonstration Ghumne Points, learning history and three-month milestones."
      />
      <ExperienceTabs active="/challenge/rewards" links={challengeLinks} />
      <ChallengeNotice />
      <LocalFeedback {...store} />
      <section className="rounded-card border border-border bg-home-inset p-5 sm:p-8">
        <p className="text-sm font-semibold">{s.season.id} · ASIA/KATHMANDU</p>
        <h2 className="mt-2 font-display text-heading">
          {s.season.start} — {s.season.end}
        </h2>
        <p className="mt-3 text-muted">
          {s.season.remainingDays} calendar days remaining · maximum{" "}
          {s.season.maximum} GP this {s.season.days}-day season.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-4">
          <Stat label="Current season GP" value={s.balance} />
          <Stat label="Lifetime earned GP" value={s.lifetime} />
          <Stat label="Daily earnings" value={s.daily} />
          <Stat label="Monthly earnings" value={s.monthly} />
        </div>
        <p className="mt-5 text-sm text-muted">
          2 GP maximum daily, 5 GP monthly. A 30-day month allows 65 GP; 90 days
          with three monthly challenges allows 195 GP. Calendar quarters vary.
        </p>
      </section>
      <RewardMilestones points={s.balance} />
      <section className="space-y-3">
        <h2 className="font-display text-heading">Previous seasons</h2>
        {s.previous.length ? (
          <ul className="divide-y divide-border">
            {s.previous.map((h) => (
              <li
                key={h.id}
                className="flex flex-wrap justify-between gap-3 py-3"
              >
                <span>{h.id} · preserved local result</span>
                <span>
                  {h.points} GP · Level {rewardLevel(h.points)}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted">
            No previous V4.1 season history on this device.
          </p>
        )}
      </section>
      <RecentHistory />
      <Link href="/challenge/leaderboard" className="home-text-link">
        View ranking policy
      </Link>
    </div>
  );
}
export function ChallengeLeaderboard({
  demonstration = false,
  embedded = false,
}: {
  demonstration?: boolean;
  embedded?: boolean;
}) {
  const today = useNepalDay(),
    store = useChallenge(),
    s = learningSummary(store.data, today);
  const [view, setView] = useState("season");
  const rows = demonstration
    ? anonymousRanking(
        view === "season" ? [195, 192, 192, 180] : [65, 62, 62, 50],
      )
    : [];
  return (
    <div className="space-y-7">
      {embedded ? (
        <h2 className="font-display text-heading text-primary">
          Anonymous ranking demonstration
        </h2>
      ) : (
        <ExperienceHeading
          name="Challenge"
          title="Let the discoveries speak."
          description="Ranking-only views. No public names, photos or account identifiers."
        />
      )}
      <ExperienceTabs active="/challenge/leaderboard" links={challengeLinks} />
      <fieldset className="flex flex-wrap gap-3">
        <legend className="mb-3 font-semibold">Ranking period</legend>
        {["season", "month"].map((p) => (
          <label key={p} className="flex min-h-control items-center gap-2">
            <input
              type="radio"
              name="ranking-period"
              value={p}
              checked={view === p}
              disabled={!store.ready}
              onChange={() => setView(p)}
            />
            {p === "season" ? "Current season" : "Current month"}
          </label>
        ))}
      </fieldset>
      <p className="text-sm text-muted">
        {store.ready
          ? view === "season"
            ? s.season.id
            : today.slice(0, 7)
          : "Preparing Nepal period…"}{" "}
        · equal scores share a rank; the next rank skips tied places (1, 2, 2,
        4).
      </p>
      {rows.length ? (
        <section className="rounded-card border border-border bg-surface p-5">
          <p role="note" className="mb-4 font-semibold">
            Development demonstration — synthetic ranking totals, no
            participants.
          </p>
          <ol className="divide-y divide-border">
            {rows.map((r, i) => (
              <li key={i} className="flex justify-between gap-3 py-4">
                <span>Rank {String(r.rank).padStart(2, "0")}</span>
                <span>{r.points} GP</span>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <section className="rounded-card border border-dashed border-border-strong p-6">
          <h2 className="font-display text-heading">
            Rankings are not connected yet.
          </h2>
          <p className="mt-3 text-muted">
            No live ranking or participant is shown. Your own rank will appear
            privately after account-bound scoring and ranking validation are
            available.
          </p>
        </section>
      )}
      <p className="text-sm text-muted">
        Your private device-local season total: {s.balance} GP. Own rank:
        unavailable. This is not a public ranking.
      </p>
    </div>
  );
}
