"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  useChallenge,
  RewardMilestones,
  ChallengeLeaderboard,
} from "./challenge-v41";
import {
  beginChallenge,
  answerChallenge,
  questionsFor,
  learningSummary,
  type ChallengeKind,
} from "@/features/experiences/challenge-v41";
import { useNepalDay } from "./nepal-day";
import {
  ExperienceHeading,
  LocalNotice,
  LocalFeedback,
  ResetLocal,
} from "./shared";
export function V41Scenarios() {
  const store = useChallenge(),
    today = useNepalDay();
  const [review, setReview] = useState(false),
    [points, setPoints] = useState(149),
    [message, setMessage] = useState("");
  async function seed(correct: number, kind: ChallengeKind) {
    if (!review) return;
    const ok = await store.exclusive((c) => {
      const period = kind === "daily" ? today : today.slice(0, 7);
      const rest = {
        ...c,
        attempts: c.attempts.filter(
          (a) =>
            !(
              a.kind === kind &&
              (kind === "daily" ? a.day : a.day.slice(0, 7)) === period
            ),
        ),
      };
      const next = beginChallenge(
        rest,
        today,
        Date.now(),
        crypto.randomUUID(),
        kind,
      );
      let a = next.attempts.at(-1)!;
      const time = Date.now();
      for (let i = 0; i < questionsFor(a).length; i++) {
        const q = questionsFor(a)[i]!;
        a = answerChallenge(
          a,
          i,
          i < correct ? q.answer : (q.answer + 1) % 4,
          time,
        );
      }
      return {
        ...next,
        attempts: next.attempts.map((old) => (old.id === a.id ? a : old)),
      };
    });
    setMessage(
      ok
        ? `Saved a synthetic ${kind} result. Open that result to inspect the real presentation.`
        : "Scenario was not saved.",
    );
    setReview(false);
  }
  const summary = learningSummary(store.data, today);
  return (
    <div className="space-y-8">
      <ExperienceHeading
        name="Passport & Challenge"
        title="V4.1 local acceptance scenarios."
        description="Development-only controls in the original app. No hosted account, reward, agency credential or ranking is affected."
      />
      <LocalNotice>
        These controls can replace the current period’s V4.1 demonstration
        attempt only after explicit review. Other periods, Passport memories,
        Discover and Together remain intact. Never a live entitlement.
      </LocalNotice>
      <div className="flex flex-wrap gap-3">
        <Link href="/passport" className="home-text-link">
          Passport introduction / book
        </Link>
        <Link href="/passport/create" className="home-text-link">
          Passport registration
        </Link>
        <Link href="/passport/collection" className="home-text-link">
          77-stamp album
        </Link>
        <Link href="/ui-preview/passport-trip" className="home-text-link">
          Trip-completion demonstration
        </Link>
        <Link href="/account" className="home-text-link">
          Account overview
        </Link>
      </div>
      <section className="space-y-4 rounded-card border border-border bg-surface p-5">
        <h2 className="font-display text-heading">
          Review a local scoring scenario
        </h2>
        <p className="text-sm text-muted">
          This replaces today’s daily or this month’s monthly demo result. It
          changes local demonstration GP. It cannot create real points. All
          scoring still uses the application model.
        </p>
        <label className="flex min-h-control items-center gap-3">
          <input
            type="checkbox"
            checked={review}
            disabled={!store.ready}
            onChange={(e) => setReview(e.target.checked)}
          />
          I approve replacing only this period’s local demonstration attempt
        </label>
        <div className="flex flex-wrap gap-3">
          {[0, 1, 2, 3].map((n) => (
            <Button
              key={n}
              variant="secondary"
              disabled={!review || !store.ready}
              onClick={() => void seed(n, "daily")}
            >
              Daily scenario {n}/3
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          {[5, 6, 7, 8, 9, 10].map((n) => (
            <Button
              key={n}
              variant="secondary"
              disabled={!review || !store.ready}
              onClick={() => void seed(n, "monthly")}
            >
              Monthly scenario {n}/10
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap gap-3">
          <Link className="home-text-link" href="/challenge/result">
            Open daily result
          </Link>
          <Link className="home-text-link" href="/challenge/monthly">
            Open monthly result
          </Link>
          <Link className="home-text-link" href="/challenge/play?practice=1">
            Play untimed practice
          </Link>
        </div>
        <p role="status">{message}</p>
        <LocalFeedback {...store} />
      </section>
      <section className="space-y-4">
        <h2 className="font-display text-heading">Reward-threshold preview</h2>
        <label className="block max-w-xs font-semibold">
          Synthetic milestone GP
          <select
            className="home-planning-input"
            value={points}
            disabled={!store.ready}
            onChange={(e) => setPoints(Number(e.target.value))}
          >
            {[149, 150, 164, 165, 179, 180].map((n) => (
              <option key={n} value={n}>
                {n} GP
              </option>
            ))}
          </select>
        </label>
        <p className="text-sm text-muted">
          Preview only, never written into your points balance. Your actual
          local season balance remains {summary.balance} GP.
        </p>
        <RewardMilestones points={points} />
      </section>
      <ChallengeLeaderboard demonstration embedded />
      <ResetLocal
        label="V4.1 Challenge demonstrations only; earlier V4 data remains"
        onReset={store.reset}
      />
    </div>
  );
}
