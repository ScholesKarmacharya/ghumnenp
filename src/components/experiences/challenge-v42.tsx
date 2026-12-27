"use client";
import Link from "next/link";
import Image from "next/image";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
  type RefObject,
} from "react";
import { Button } from "@/components/ui/button";
import { useHydrated } from "@/components/ui/use-hydrated";
import { localKeys, useLocalRecords } from "./local-store";
import {
  ExperienceHeading,
  ExperienceTabs,
  LocalNotice,
  LocalFeedback,
  Stat,
  ResetLocal,
} from "./shared";
import { ExperienceDialog } from "./experience-dialog";
import {
  challengeV41Schema,
  emptyChallengeV41,
  periodKey,
  anonymousRanking,
  expireChallenge,
} from "@/features/experiences/challenge-v41";
import {
  activationDay,
  activeV42,
  beginV42,
  answerV42,
  expireV42,
  correctV42,
  summaryV42,
  challengeV42Schema,
  emptyV42,
  milestonesV42,
  nepalDayAt,
} from "@/features/experiences/challenge-v42";
import {
  selectV42,
  type QuizKind,
} from "@/features/experiences/quiz-selection-v42";
import {
  bankReport,
  type QuestionV42,
} from "@/features/experiences/quiz-bank-v42";
import photographs from "../../../public/images/discovery/photography.json";
import styles from "./passport-challenge.module.css";
const defaultClock = { now: () => Date.now(), preview: false };
const Clock = createContext(defaultClock);
export function V42Scenario({
  children,
  now,
}: {
  children: ReactNode;
  now: () => number;
}) {
  return (
    <Clock value={{ now, preview: true }}>
      <LocalNotice>
        Development scenario · simulated January 2027 period, separate preview
        records. No authoritative GP or real rankings.
      </LocalNotice>
      {children}
    </Clock>
  );
}
function subscribeClock(fn: () => void) {
  const timer = setInterval(fn, 100);
  document.addEventListener("visibilitychange", fn);
  window.addEventListener("pageshow", fn);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", fn);
    window.removeEventListener("pageshow", fn);
  };
}
export function useV42() {
  const clock = useContext(Clock),
    ready = useHydrated(),
    now = useSyncExternalStore(
      subscribeClock,
      () => Math.floor(clock.now() / 100) * 100,
      () => 0,
    ),
    day = ready ? nepalDayAt(now) : "1970-01-01";
  const store = useLocalRecords(
    clock.preview ? localKeys.challengeV42Preview : localKeys.challengeV42,
    challengeV42Schema,
    emptyV42,
  );
  const legacy = useLocalRecords(
    localKeys.challengeV41,
    challengeV41Schema,
    emptyChallengeV41,
  );
  useEffect(() => {
    if (
      clock.preview ||
      !legacy.ready ||
      legacy.error ||
      !legacy.data.attempts.some(
        (a) => a.completedAt === null && now >= a.deadline,
      )
    )
      return;
    void legacy.exclusive((c) => ({
      ...c,
      attempts: c.attempts.map((a) => expireChallenge(a, now)),
    }));
  }, [clock.preview, legacy, now]);
  useEffect(() => {
    if (
      !store.ready ||
      store.error ||
      !store.data.attempts.some(
        (a) => a.completedAt === null && now >= a.deadline,
      )
    )
      return;
    void store.exclusive((c) => ({
      ...c,
      attempts: c.attempts.map((a) => expireV42(a, now)),
    }));
  }, [store, now]);
  function href(path: string) {
    if (!clock.preview) return path;
    const u = new URL(path, "https://local.invalid");
    const view =
      u.pathname.replace("/challenge", "").replace(/^\//, "") || "home";
    return (
      "/ui-preview/v42?view=" +
      view +
      (u.searchParams.get("kind") === "monthly" ? "&kind=monthly" : "") +
      (u.searchParams.get("practice") === "1" ? "&practice=1" : "")
    );
  }
  const summary = useMemo(
    () => summaryV42(store.data, legacy.data, day),
    [store.data, legacy.data, day],
  );
  return {
    store,
    legacy,
    day,
    now,
    clock,
    href,
    ready: ready && store.ready && legacy.ready,
    summary,
  };
}
const links = [
  ["/challenge", "Daily Challenge"],
  ["/challenge/monthly", "Monthly Grand Challenge"],
  ["/challenge/rewards", "Ghumne Points"],
  ["/challenge/leaderboard", "Rankings"],
] as const;
function Frame({
  title,
  description,
  active,
  children,
}: {
  title: string;
  description: string;
  active: string;
  children: ReactNode;
}) {
  const s = useV42();
  return (
    <div className="min-w-0 space-y-7 [overflow-wrap:anywhere]">
      <ExperienceHeading
        name="Challenge"
        title={title}
        description={description}
      />
      <ExperienceTabs
        active={s.href(active)}
        links={links.map(([href, label]) => [s.href(href), label] as const)}
      />
      <LocalNotice>
        Learning demonstration · device-local, resettable GP. No cash value,
        account sync, reward authorization or live rankings.
      </LocalNotice>
      {!s.ready ? (
        <p role="status">Preparing Nepal dates and local points…</p>
      ) : (
        children
      )}
    </div>
  );
}
function panelClass() {
  return "min-w-0 rounded-card border border-border bg-surface p-5 sm:p-7";
}
export function V42Home() {
  const s = useV42(),
    d = s.store.data.attempts.find(
      (a) => a.kind === "daily" && a.day === s.day,
    ),
    m = s.store.data.attempts.find(
      (a) =>
        a.kind === "monthly" &&
        periodKey(a.day, "monthly") === s.day.slice(0, 7),
    );
  return (
    <Frame
      title="Five questions. A little more Nepal."
      description="A daily journey through the places and details worth knowing."
      active="/challenge"
    >
      <LocalFeedback {...s.store} />
      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
        <section className={panelClass()}>
          <p className="text-sm font-semibold text-muted">
            TODAY · {s.day} · ASIA/KATHMANDU
          </p>
          <h2 className="mt-4 font-display text-section text-primary">
            Today’s challenge
          </h2>
          <p className="mt-3 max-w-reading text-muted">
            Five places, five quick decisions. Everyone receives the same daily
            learning set.
          </p>
          <div
            role="group"
            aria-label="Daily challenge facts"
            className="my-6 grid grid-cols-1 gap-4 border-y border-border py-5 sm:grid-cols-3"
          >
            <Stat
              label="Questions"
              value="5"
              detail="1 easy · 2 medium · 1 hard · 1 expert"
            />
            <Stat
              label="Per question"
              value="5 seconds"
              detail="Up to 25 seconds total"
            />
            <Stat
              label="Maximum"
              value="3 GP"
              detail="Local demonstration points"
            />
          </div>
          <p className="mb-5 text-sm text-muted">
            5/5 → 3 GP · 4/5 → 2 GP · 3/5 → 1 GP. Unanswered questions are
            incorrect. One eligible attempt per Nepal day.
          </p>
          <Link
            className="home-action bg-primary text-white"
            href={s.href(
              d?.completedAt != null ? "/challenge/result" : "/challenge/play",
            )}
          >
            {d?.completedAt != null
              ? "View today's result"
              : d
                ? "Resume today’s challenge"
                : "Play today’s challenge"}
          </Link>
        </section>
        <aside className="space-y-5">
          <section className={panelClass()}>
            <p className="text-sm font-semibold text-muted">
              CURRENT SEASON · {s.summary.season.id}
            </p>
            <p className="mt-3 font-display text-4xl text-primary">
              {s.summary.balance} <span className="text-xl">GP</span>
            </p>
            <p className="mt-3 text-sm text-muted">
              {s.summary.streak} day streak · {s.summary.completed} daily
              challenges completed
            </p>
            <p className="mt-2 text-sm text-muted">
              {s.summary.season.remainingDays} days remaining · maximum{" "}
              {s.summary.season.maximum} GP
            </p>
            <Link
              className="home-text-link mt-4"
              href={s.href("/challenge/rewards")}
            >
              View seasonal progress
            </Link>
          </section>
          <section className={panelClass()}>
            <h2 className="font-display text-heading text-primary">
              Monthly Grand Challenge
            </h2>
            <p className="my-3 text-sm text-muted">
              10 questions · 10 seconds each · up to 5 GP. A more demanding,
              separate set.
            </p>
            <p className="mb-4 text-sm">
              {m?.completedAt != null
                ? "Completed this month"
                : m
                  ? "Ready to resume"
                  : "One eligible attempt per Nepal calendar month"}
            </p>
            <Link
              className="home-text-link"
              href={s.href("/challenge/monthly")}
            >
              Open monthly challenge
            </Link>
          </section>
        </aside>
      </div>
      <section className="grid min-w-0 gap-5 md:grid-cols-2">
        <div className={panelClass()}>
          <h2 className="font-display text-heading text-primary">
            Explore at your own pace
          </h2>
          <p className="my-3 text-muted">
            Unlimited untimed practice. No GP, deadlines or streak pressure.
          </p>
          <Link
            className="home-text-link"
            href={s.href("/challenge/play?practice=1")}
          >
            Start practice
          </Link>
        </div>
        <div className={panelClass()}>
          <h2 className="font-display text-heading text-primary">
            A place in the rankings
          </h2>
          <p className="my-3 text-muted">
            Your numerical position will be available when verified ranking data
            is connected.
          </p>
          <Link
            className="home-text-link"
            href={s.href("/challenge/leaderboard")}
          >
            View rankings
          </Link>
        </div>
      </section>
      <History />
      <BankDisclosure />
      <ResetLocal
        onReset={s.store.reset}
        label="V4.2 Challenge records only; V4.1 history is preserved"
      />
    </Frame>
  );
}
function BankDisclosure() {
  const report = bankReport();
  return (
    <details className="text-sm leading-relaxed text-muted">
      <summary className="min-h-control cursor-pointer py-3 font-semibold">
        Question bank and fair-play limits
      </summary>
      <p>
        {report.total} source-reviewed questions of the 1,100 target. Difficulty
        is editorial, not calibrated. Monthly questions are reserved separately
        for the entire season. Daily pools repeat after exhaustion. This public
        answer bank and device-local storage cannot prevent cheating.
      </p>
      <p className="mt-2">
        Monthly sets include landmarks, geographical clues, coordinate maps and
        two-option true/false. The first month of each season includes a
        licensed photograph. Coordinate diagrams are not boundary maps or
        navigation aids.
      </p>
    </details>
  );
}
function History() {
  const s = useV42();
  return (
    <section className={panelClass()}>
      <h2 className="font-display text-heading text-primary">
        Challenge history
      </h2>
      {!s.summary.history.length ? (
        <p className="mt-3 text-muted">
          No completed challenges on this device.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-border">
          {s.summary.history.slice(0, 30).map((a) => (
            <li
              className="flex flex-wrap justify-between gap-2 py-3 text-sm"
              key={a.id}
            >
              <span>
                {a.day} · {a.reason} · {a.version.toUpperCase()}
              </span>
              <span>
                {a.correct}/{a.total} · {a.points} GP
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm text-muted">
        Lifetime: {s.summary.lifetime} local GP. Historical scores keep their
        original rules. Showing up to 30 recent attempts.
      </p>
    </section>
  );
}
const photo = photographs.find((p) => p.slug === "pokhara")!;
export async function prepareQuizMedia(
  questions: readonly QuestionV42[],
  load: (url: string) => Promise<void>,
) {
  const urls = [
    ...new Set(questions.filter((q) => q.photo).map(() => photo.file)),
  ];
  try {
    await Promise.all(urls.map((url) => load(url)));
    return "ready" as const;
  } catch {
    return "text-fallback" as const;
  }
}
function loadImage(url: string) {
  const image = new window.Image();
  image.src = url;
  return image.decode();
}
function QuizMap({ question }: { question: QuestionV42 }) {
  const point = question.mapPoint;
  if (!point) return null;
  const x = (longitude: number) => 45 + (longitude - 80) * 40,
    y = (latitude: number) => 180 - (latitude - 26.5) * 50;
  return (
    <figure className="my-5 rounded-control border border-border bg-home-inset p-4">
      <svg
        viewBox="0 0 400 225"
        className="h-auto w-full"
        role="img"
        aria-label={`Coordinate diagram: marked point at ${point.latitude.toFixed(2)} degrees north, ${point.longitude.toFixed(2)} degrees east`}
      >
        <rect
          x="45"
          y="30"
          width="320"
          height="150"
          fill="none"
          stroke="currentColor"
          opacity=".3"
        />
        {[27, 28, 29].map((v) => (
          <g key={v}>
            <line
              x1="45"
              x2="365"
              y1={y(v)}
              y2={y(v)}
              stroke="currentColor"
              opacity=".2"
            />
            <text x="5" y={y(v) + 5} fontSize="14" fill="currentColor">
              {v}°N
            </text>
          </g>
        ))}
        {[81, 83, 85, 87].map((v) => (
          <g key={v}>
            <line
              x1={x(v)}
              x2={x(v)}
              y1="30"
              y2="180"
              stroke="currentColor"
              opacity=".2"
            />
            <text x={x(v) - 15} y="207" fontSize="14" fill="currentColor">
              {v}°E
            </text>
          </g>
        ))}
        <circle
          cx={x(point.longitude)}
          cy={y(point.latitude)}
          r="8"
          fill="var(--color-terracotta)"
          stroke="var(--color-forest)"
          strokeWidth="2"
        />
      </svg>
      <figcaption className="text-sm leading-relaxed text-muted">
        Marked reference point: {point.latitude.toFixed(2)}°N,{" "}
        {point.longitude.toFixed(2)}°E. Original coordinate diagram from UNESCO
        reference coordinates. No boundaries shown; not for navigation.
      </figcaption>
    </figure>
  );
}
function QuizPhoto({
  question,
  media,
}: {
  question: QuestionV42;
  media: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!question.photo) return null;
  return (
    <figure className="my-5 min-w-0 overflow-hidden rounded-control border border-border bg-home-inset">
      {media === "ready" && !failed ? (
        <Image
          src={photo.file}
          width={photo.width}
          height={photo.height}
          alt="Small boats on a Nepal lake, with wooded hills beyond"
          unoptimized
          loading="eager"
          className="aspect-[16/6] max-h-56 w-full object-cover object-bottom"
          onError={() => setFailed(true)}
        />
      ) : (
        <p className="p-5 text-sm">
          Text clue: this lake is beside Nepal’s well-known lakeside city in
          Kaski.
        </p>
      )}
      <figcaption className="p-3 text-sm">
        Photo:{" "}
        <a
          className="underline underline-offset-4"
          href={photo.source}
          target="_blank"
          rel="noreferrer"
        >
          {photo.author}
        </a>{" "}
        ·{" "}
        <a
          className="underline underline-offset-4"
          href={photo.licenseUrl}
          target="_blank"
          rel="noreferrer"
        >
          {photo.license}
        </a>
        . Resized/cropped WebP.
      </figcaption>
    </figure>
  );
}
export function V42Play({
  practice = false,
  kind = "daily",
}: {
  practice?: boolean;
  kind?: QuizKind;
}) {
  const s = useV42(),
    [practiceAnswers, setPracticeAnswers] = useState<(number | null)[]>([]),
    [round, setRound] = useState(0),
    [started, setStarted] = useState(false),
    [busy, setBusy] = useState(false),
    [feedback, setFeedback] = useState(""),
    [celebrate, setCelebrate] = useState(false),
    [prepared, setPrepared] = useState<{ key: string; status: string } | null>(
      null,
    );
  const attempt = s.store.data.attempts.find(
    (a) => a.kind === kind && periodKey(a.day, kind) === periodKey(s.day, kind),
  );
  const earlierAttempt = s.legacy.data.attempts.find(
    (a) => a.kind === kind && periodKey(a.day, kind) === periodKey(s.day, kind),
  );
  const practiceDay = s.ready
    ? new Date(Date.parse(s.day + "T00:00:00Z") + round * 86400000)
        .toISOString()
        .slice(0, 10)
    : activationDay;
  const questions = selectV42(
      practice
        ? practiceDay
        : (attempt?.day ?? (s.ready ? s.day : activationDay)),
      practice ? "daily" : kind,
    ),
    answers = practice ? practiceAnswers : (attempt?.answers ?? []),
    complete = practice ? answers.length === 5 : attempt?.completedAt != null,
    active = practice ? started : Boolean(attempt),
    index = answers.length,
    question = questions[index];
  const heading = useRef<HTMLHeadingElement>(null),
    panel = useRef<HTMLElement>(null),
    lock = useRef(false),
    last = useRef("");
  const mediaKey = questions
    .filter((q) => q.photo)
    .map((q) => q.id)
    .join("|");
  const media = prepared?.key === mediaKey ? prepared.status : "loading";
  useEffect(() => {
    let cancelled = false;
    void prepareQuizMedia(
      mediaKey ? [{ photo: "pokhara" } as QuestionV42] : [],
      loadImage,
    ).then((result) => {
      if (!cancelled) setPrepared({ key: mediaKey, status: result });
    });
    return () => {
      cancelled = true;
    };
  }, [mediaKey]);
  useEffect(() => {
    // Hand off the viewport only after the current question has committed.
    // Clock ticks do not rerun this effect or steal unrelated focus.
    if (active && !complete)
      panel.current?.scrollIntoView({ block: "start", behavior: "instant" });
    if ((active && !complete) || (complete && !celebrate))
      heading.current?.focus({ preventScroll: true });
  }, [active, complete, index, celebrate]);
  useEffect(() => {
    if (
      !practice &&
      attempt &&
      attempt.completedAt === null &&
      attempt.answers.at(-1) === null
    ) {
      const key = attempt.id + attempt.answers.length;
      if (last.current !== key) {
        last.current = key;
        queueMicrotask(() =>
          setFeedback(
            "Time expired. Unanswered question counted as incorrect.",
          ),
        );
      }
    }
  }, [attempt, practice]);
  async function begin() {
    if (lock.current || media === "loading") return;
    lock.current = true;
    setBusy(true);
    try {
      if (practice) {
        setStarted(true);
        setPracticeAnswers([]);
        return;
      }
      if (!s.ready || s.store.error || s.legacy.error || !activeV42(s.day))
        return;
      await s.store.exclusive((c) =>
        beginV42(
          c,
          s.day,
          s.clock.now(),
          crypto.randomUUID(),
          kind,
          s.legacy.data,
        ),
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function choose(choice: number) {
    if (lock.current || !question || complete) return;
    lock.current = true;
    setBusy(true);
    try {
      if (practice) {
        setPracticeAnswers((a) => (a.length === index ? [...a, choice] : a));
        setFeedback("Answer recorded.");
        return;
      }
      if (!attempt) return;
      const expected = attempt.id;
      let outcome = "stale" as "stale" | "answer" | "timeout";
      let perfect = false;
      const saved = await s.store.exclusive((c) => ({
        ...c,
        attempts: c.attempts.map((a) => {
          if (a.id !== expected) return a;
          const now = s.clock.now(),
            next = answerV42(a, index, choice, now);
          if (next !== a) {
            outcome = now >= a.deadline ? "timeout" : "answer";
            perfect =
              next.completedAt !== null &&
              correctV42(next) === questions.length;
          }
          return next;
        }),
      }));
      setFeedback(
        !saved
          ? "The local save could not be confirmed. Review the stored result before continuing."
          : outcome === "timeout"
            ? "Time expired. Unanswered question counted as incorrect."
            : outcome === "answer"
              ? `Answer recorded: ${question.options[choice]}.`
              : "This question was already settled. Review the saved answer.",
      );
      if (saved && perfect) setCelebrate(true);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const correct = answers.reduce<number>(
      (n, a, i) => n + Number(a === questions[i]?.answer),
      0,
    ),
    gp = practice ? 0 : (attempt?.earnedGp ?? 0);
  return (
    <Frame
      title={
        practice
          ? "Practice. No clock, no points."
          : kind === "monthly"
            ? "Monthly Grand Challenge"
            : "Today’s challenge"
      }
      description={
        practice
          ? "Take your time and learn something new about Nepal."
          : "A short, device-local learning challenge. Unanswered questions count as incorrect."
      }
      active={kind === "monthly" ? "/challenge/monthly" : "/challenge"}
    >
      <LocalFeedback {...s.store} />
      <p role="status" aria-live="polite" className="text-sm text-primary">
        {feedback}
      </p>
      {complete ? (
        <>
          <Result
            questions={questions}
            answers={answers}
            gp={gp}
            practice={practice}
            focusRef={heading}
          />
          {practice ? (
            <Button
              onClick={() => {
                setRound((r) => r + 1);
                setPracticeAnswers([]);
                setStarted(false);
              }}
            >
              Practice again
            </Button>
          ) : (
            <p className="text-sm text-muted">
              Next eligible {kind} attempt at the next Nepal{" "}
              {kind === "daily" ? "midnight" : "calendar month"}. Completed
              answers cannot be changed.
            </p>
          )}
          <Celebration
            open={celebrate && !practice}
            onClose={() => setCelebrate(false)}
            correct={correct}
            total={questions.length}
            gp={gp}
          />
        </>
      ) : active && question ? (
        <section
          ref={panel}
          className="mx-auto max-w-3xl min-w-0"
          aria-label="Challenge question"
        >
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold">
              Question {index + 1}/{questions.length} · {question.difficulty}
            </p>
            <div
              role={practice ? undefined : "timer"}
              aria-label={practice ? undefined : "Time remaining"}
              aria-live="off"
              className="rounded-control border border-border bg-home-inset px-5 py-3 font-semibold text-primary"
            >
              {practice
                ? "Untimed"
                : Math.max(
                    0,
                    Math.ceil(((attempt?.deadline ?? 0) - s.now) / 1000),
                  ) + "s"}
            </div>
          </div>
          <progress
            aria-label="Question progress"
            className="mb-5 h-2 w-full accent-primary"
            value={index}
            max={questions.length}
          />
          <h2
            id="question-heading"
            ref={heading}
            tabIndex={-1}
            className="font-display text-heading text-primary focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            {question.prompt}
          </h2>
          <QuizPhoto key={question.id} question={question} media={media} />
          <QuizMap question={question} />
          <div
            role="group"
            aria-label="Answer choices"
            className="mt-6 grid min-w-0 gap-3 sm:grid-cols-2"
          >
            {question.options.map((option, i) => (
              <Button
                key={option}
                disabled={busy}
                variant="secondary"
                className="min-h-14 min-w-0 justify-start px-5 py-4 text-left whitespace-normal"
                onClick={() => void choose(i)}
              >
                <span>{option}</span>
              </Button>
            ))}
          </div>
          <p className="mt-5 text-sm text-muted">
            {practice
              ? "Practice is unlimited and never earns GP."
              : "The clock continues in background tabs and across refreshes."}
          </p>
        </section>
      ) : (
        <section className={panelClass()}>
          <h2 className="font-display text-heading text-primary">
            {practice
              ? "Explore the five-question format"
              : kind === "daily"
                ? "Five questions · up to 25 seconds"
                : "Ten questions · up to 100 seconds"}
          </h2>
          <p className="my-4 text-muted">
            {practice
              ? "Untimed. Four choices per question."
              : "One eligible local attempt. Answers advance immediately; timeouts count as incorrect."}
          </p>
          <p className="mb-4 text-sm text-muted">
            {kind === "daily"
              ? "1 easy · 2 medium · 1 hard · 1 expert"
              : "1 easy · 2 medium · 3 hard · 4 expert"}
          </p>
          {!practice && earlierAttempt && (
            <p className="mb-4 text-sm text-muted">
              An earlier-rule attempt already occupies this period. Its original
              score is retained; the next eligible attempt is in the next
              period.
            </p>
          )}
          {media === "text-fallback" && (
            <p role="status" className="mb-4 text-sm">
              The photograph could not load. A text clue is ready before the
              timer starts.
            </p>
          )}
          <Button
            onClick={() => void begin()}
            disabled={
              !s.ready ||
              busy ||
              media === "loading" ||
              !!s.store.error ||
              !!s.legacy.error ||
              (!practice && !activeV42(s.day)) ||
              (!practice && !!earlierAttempt)
            }
          >
            {media === "loading"
              ? "Preparing quiz media…"
              : practice
                ? "Begin practice"
                : `Begin ${kind} challenge`}
          </Button>
        </section>
      )}
      <Link className="home-text-link" href={s.href("/challenge")}>
        Back to Challenge
      </Link>
    </Frame>
  );
}
function Result({
  questions,
  answers,
  gp,
  practice = false,
  focusRef,
}: {
  questions: QuestionV42[];
  answers: (number | null)[];
  gp: number;
  practice?: boolean;
  focusRef?: RefObject<HTMLHeadingElement | null>;
}) {
  const correct = answers.reduce<number>(
    (n, a, i) => n + Number(a === questions[i]?.answer),
    0,
  );
  return (
    <section className="space-y-6">
      <header className={panelClass()}>
        <p className="text-sm font-semibold text-muted">
          {practice
            ? "UNTIMED PRACTICE COMPLETE"
            : "COMPLETED · LOCAL DEMONSTRATION"}
        </p>
        <h2
          id="quiz-result"
          ref={focusRef}
          tabIndex={-1}
          className="mt-3 font-display text-section text-primary"
        >
          {correct}/{questions.length} correct
        </h2>
        <p className="mt-2 text-xl font-semibold text-primary">
          {practice
            ? "0 GP · Practice does not award points"
            : `${gp} GP earned`}
        </p>
        <p className="mt-3 text-muted">
          {correct === questions.length
            ? "Congratulations!"
            : correct >= questions.length - 1
              ? "Excellent work!"
              : correct >= Math.ceil(questions.length * 0.6)
                ? "Well done!"
                : "Keep exploring. Come back tomorrow!"}
        </p>
      </header>
      <h2 className="font-display text-heading text-primary">
        Review your answers
      </h2>
      <ol className="space-y-4">
        {questions.map((q, i) => (
          <li key={q.id} className={panelClass()}>
            <p className="text-sm font-semibold text-muted">
              {i + 1}. {q.difficulty} · {q.format}
            </p>
            <h3 className="mt-2 font-semibold text-primary">{q.prompt}</h3>
            <p className="mt-3 text-sm">
              Your answer:{" "}
              {answers[i] == null ? "Unanswered" : q.options[answers[i]!]}
            </p>
            <p className="mt-1 text-sm font-semibold">
              Correct answer: {q.options[q.answer]}
            </p>
            <p className="mt-3 leading-relaxed text-muted">{q.explanation}</p>
            <p className="mt-3 text-sm">
              <a
                className="home-text-link"
                href={q.source}
                target="_blank"
                rel="noreferrer"
              >
                Source and context
              </a>{" "}
              · {q.sourceLocator}
            </p>
            {q.related && (
              <Link
                className="home-text-link mt-3"
                href={"/packages?destination=" + encodeURIComponent(q.related)}
              >
                Explore related package discovery
              </Link>
            )}
            {!q.related && q.relatedDistrict && (
              <Link
                className="home-text-link mt-3"
                href={"/passport/collection/" + q.relatedDistrict}
              >
                Explore this district’s stamp collection
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
function Celebration({
  open,
  onClose,
  correct,
  total,
  gp,
}: {
  open: boolean;
  onClose: () => void;
  correct: number;
  total: number;
  gp: number;
}) {
  const s = useV42();
  return (
    <ExperienceDialog open={open} onClose={onClose} titleId="v42-celebration">
      <div className="text-center">
        <div aria-hidden="true" className={styles.confetti}>
          {Array.from({ length: 18 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <h2
          id="v42-celebration"
          className="mt-5 font-display text-section text-primary"
        >
          Congratulations!
        </h2>
        <p className="mt-4 text-3xl font-semibold text-primary">
          {correct}/{total} · +{gp} GP
        </p>
        <p className="my-5 text-muted">
          Season {s.summary.season.id}: {s.summary.balance} local GP. A perfect
          moment of discovery.
        </p>
        <Button onClick={onClose}>Continue</Button>
        <p className="mt-4 text-sm text-muted">
          Demonstration points only. Rewards are not approved or redeemable.
        </p>
      </div>
    </ExperienceDialog>
  );
}
export function V42Result({ kind = "daily" }: { kind?: QuizKind }) {
  const s = useV42(),
    a = s.store.data.attempts.find(
      (a) =>
        a.kind === kind && periodKey(a.day, kind) === periodKey(s.day, kind),
    );
  return (
    <Frame
      title="A little more Nepal, learned."
      description="Your answers and the sources behind them."
      active="/challenge"
    >
      {a?.completedAt != null ? (
        <Result
          questions={selectV42(a.day, a.kind)}
          answers={a.answers}
          gp={a.earnedGp ?? 0}
        />
      ) : (
        <p>
          No completed {kind} attempt for this period.{" "}
          <Link
            className="home-text-link"
            href={s.href(
              kind === "monthly" ? "/challenge/monthly" : "/challenge/play",
            )}
          >
            Open challenge
          </Link>
        </p>
      )}
    </Frame>
  );
}
export function V42Rewards() {
  const s = useV42(),
    next = milestonesV42.find((r) => s.summary.balance < r.points);
  const monthly = [...s.store.data.attempts, ...s.legacy.data.attempts].find(
    (a) =>
      a.kind === "monthly" && periodKey(a.day, "monthly") === s.day.slice(0, 7),
  );
  return (
    <Frame
      title="Small discoveries. Seasonal progress."
      description="Mystery tiers, honest limits and a record of what you have learned."
      active="/challenge/rewards"
    >
      <section className={panelClass()}>
        <p className="text-sm font-semibold text-muted">
          {s.summary.season.id} · {s.summary.season.start} –{" "}
          {s.summary.season.end}
        </p>
        <h2 className="mt-3 font-display text-section text-primary">
          {s.summary.balance} local GP
        </h2>
        <p className="my-3 text-muted">
          {s.summary.season.remainingDays} days remaining ·{" "}
          {s.summary.completed} daily challenges completed · maximum{" "}
          {s.summary.season.maximum} GP
        </p>
        <p className="my-3 text-sm text-muted">
          Monthly status:{" "}
          {monthly?.completedAt != null
            ? "completed this month"
            : monthly
              ? "ready to resume"
              : "available this month"}
          .
        </p>
        <progress
          className="my-3 h-3 w-full accent-primary"
          aria-label="Season reward progress"
          value={Math.min(s.summary.balance, 275)}
          max={275}
        />
        <p>
          {next
            ? `${next.points - s.summary.balance} GP to Reward Tier ${next.tier}`
            : "Highest threshold reached: Reward Tier 1"}
        </p>
        <p className="mt-3 text-sm text-muted">
          Only the highest eligible tier applies. Thresholds are learning
          demonstrations; availability, quantities, sponsors and eligibility are
          commercially unapproved.
        </p>
      </section>
      <div className="grid min-w-0 gap-4 md:grid-cols-3">
        {milestonesV42.map((r) => (
          <section key={r.tier} className={panelClass()}>
            <div
              className="mb-4 flex size-14 items-center justify-center rounded-control border border-border bg-home-inset text-2xl text-primary"
              aria-hidden="true"
            >
              ?
            </div>
            <h2 className="font-display text-heading text-primary">
              Reward Tier {r.tier}
            </h2>
            <p className="mt-3 font-semibold">{r.points} GP</p>
            <p className="mt-3 text-sm text-muted">
              Mystery reward · not revealed
            </p>
            <p className="mt-2 text-sm">
              {s.summary.balance < r.points
                ? "Threshold not reached"
                : s.summary.tier === r.tier
                  ? "Highest local threshold reached"
                  : "Superseded by a higher tier"}
            </p>
            <p className="mt-2 text-sm text-muted">
              Availability unapproved. No redemption.
            </p>
          </section>
        ))}
      </div>
      <section className={panelClass()}>
        <h2 className="font-display text-heading text-primary">
          Previous seasons
        </h2>
        {s.summary.previous.length ? (
          <ul className="mt-3 space-y-2">
            {s.summary.previous.map((p) => (
              <li key={p.id}>
                {p.id} · {p.points} GP · original scoring retained
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted">
            No previous completed seasons on this device.
          </p>
        )}
        <p className="mt-3 text-sm text-muted">
          V4.2 begins {activationDay}, Nepal time. Earlier seasons keep their
          existing scores and thresholds.
        </p>
      </section>
      <History />
    </Frame>
  );
}
export function V42Leaderboard({
  demonstration = false,
}: {
  demonstration?: boolean;
}) {
  const [period, setPeriod] = useState<"season" | "month">("season"),
    s = useV42();
  return (
    <Frame
      title="Discovery, by the numbers."
      description="Numerical rankings without public names or personal details."
      active="/challenge/leaderboard"
    >
      <div
        className="flex flex-wrap gap-3"
        role="group"
        aria-label="Ranking period"
      >
        {(["season", "month"] as const).map((p) => (
          <Button
            key={p}
            variant={p === period ? "primary" : "secondary"}
            aria-pressed={p === period}
            onClick={() => setPeriod(p)}
          >
            {p === "season" ? "Seasonal rankings" : "Monthly rankings"}
          </Button>
        ))}
      </div>
      <section className={panelClass()}>
        <h2 className="font-display text-heading text-primary">
          {period === "season" ? s.summary.season.id : s.day.slice(0, 7)}
        </h2>
        {demonstration ? (
          <>
            <p className="my-4 text-sm font-semibold text-terracotta">
              Development fixture · no genuine users
            </p>
            <ol className="divide-y divide-border">
              {anonymousRanking(
                period === "season" ? [285, 279, 270, 270, 255] : [5, 5, 4, 3],
              ).map((r, i) => (
                <li key={i} className="flex justify-between gap-4 py-4">
                  <span>Rank {r.rank}</span>
                  <span>{r.points} GP</span>
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p className="my-5 text-muted">
            Rankings are not available yet. There are no verified leaderboard
            records to display.
          </p>
        )}
        <p className="mt-4 text-sm font-semibold">Your position: unavailable</p>
        <p className="mt-2 text-sm text-muted">
          Local points cannot establish your position among other travelers.
        </p>
      </section>
    </Frame>
  );
}
