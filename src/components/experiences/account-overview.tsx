"use client";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { T } from "@/components/discovery/locale";
import { usePassport } from "./passport";
import { useV42 } from "./challenge-v42";
import { useTogether } from "./together";
import { useSavedTrips } from "@/components/packages/saved-trips";
import { devicePlans, PLANS_KEY } from "@/features/discovery/local-planning";
import { activeV42 } from "@/features/experiences/challenge-v42";
import { rewardLevel } from "@/features/experiences/challenge-v41";
import { usePersonalPassport, usePassportClaims } from "./passport-personal-ui";
import { collectionProgress } from "@/features/experiences/passport-personal";
import { useNepalDay } from "./nepal-day";
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  window.addEventListener("ghumne:planning-space", fn);
  return () => {
    window.removeEventListener("storage", fn);
    window.removeEventListener("ghumne:planning-space", fn);
  };
}
function read() {
  try {
    return localStorage.getItem(PLANS_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}
export function AccountExperienceOverview() {
  const p = usePassport();
  const combinedChallenge = useV42();
  const c = activeV42(combinedChallenge.day)
    ? combinedChallenge.store
    : combinedChallenge.legacy;
  const g = useTogether();
  const saved = useSavedTrips();
  const personal = usePersonalPassport();
  const claims = usePassportClaims();
  const today = useNepalDay();
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const plans = devicePlans(raw);
  const progress = collectionProgress(
    p.data,
    claims.data,
    personal.data.profile?.id,
  );
  const challenge = combinedChallenge.summary;
  const latestStamp = [
    ...p.data.memories.map((m) => ({ district: m.district, date: m.date })),
    ...claims.data.claims
      .filter((claim) => claim.traveler === personal.data.profile?.id)
      .flatMap((claim) =>
        claim.districts.map((district) => ({ district, date: claim.date })),
      ),
  ].sort((a, b) => b.date.localeCompare(a.date))[0];
  const monthlyAttempt = c.data.attempts.find(
    (a) => a.kind === "monthly" && a.day.slice(0, 7) === today.slice(0, 7),
  );
  const next = [...g.data.drafts]
    .filter((d) => d.start >= today)
    .sort((a, b) => a.start.localeCompare(b.start))[0];
  const activity = [
    ...p.data.memories.map((m) => ({
      label: `Memory: ${m.title}`,
      date: m.date,
      href: "/passport",
    })),
    ...challenge.history.map((a) => ({
      label: `Challenge: ${a.correct}/${a.total} · ${a.points} local GP`,
      date: a.day,
      href: "/challenge",
    })),
    ...g.data.drafts.map((d) => ({
      label: `Private plan: ${d.title}`,
      date: d.updatedAt.slice(0, 10),
      href: `/together/${d.id}`,
    })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 4);
  return (
    <section
      aria-labelledby="your-ghumne"
      className="min-w-0 space-y-6 border-t border-border pt-6 [overflow-wrap:anywhere]"
    >
      <div>
        <h2 id="your-ghumne" className="font-display text-heading text-primary">
          <T>Your four ways to travel.</T>
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Device-local overview, separate from your authenticated profile above.
          Signing in does not synchronize these records; shared-browser users
          can see them.
        </p>
      </div>
      <section
        className="grid grid-cols-1 gap-4 rounded-control border border-border bg-home-inset p-4 sm:grid-cols-2"
        aria-label="Passport and Challenge summary"
      >
        <div>
          <h3 className="font-semibold text-primary">
            Your personalized Passport
          </h3>
          <p className="mt-2 text-sm text-muted">
            {personal.data.profile
              ? "A personal passport is saved on this device."
              : "No personalized passport created yet."}{" "}
            {progress.districts}/77 districts · verified stamps: 0.
          </p>
          <Link className="home-text-link mt-2" href="/passport/collection">
            Open stamp collection
          </Link>
          <p className="mt-2 text-sm text-muted">
            Latest dated stamp:{" "}
            {latestStamp
              ? `${latestStamp.district.replaceAll("-", " ")} · ${latestStamp.date}`
              : "No dated collection yet"}
            .
          </p>
        </div>
        <div>
          <h3 className="font-semibold text-primary">
            {c.ready
              ? `${challenge.season.id} · ${challenge.balance} demonstration GP`
              : "Preparing local Challenge summary…"}
          </h3>
          <p className="mt-2 text-sm text-muted">
            Season qualification:{" "}
            {(
              activeV42(today) ? challenge.tier : rewardLevel(challenge.balance)
            )
              ? `${activeV42(today) ? "Tier" : "Level"} ${activeV42(today) ? challenge.tier : rewardLevel(challenge.balance)} (highest only)`
              : "No reward level reached"}
            . Monthly challenge:{" "}
            {monthlyAttempt
              ? monthlyAttempt.completedAt !== null
                ? "completed on this device; next attempt next month"
                : "ready to resume on this device"
              : "available as a local learning demonstration"}
            .
          </p>
          <Link className="home-text-link mt-2" href="/challenge/monthly">
            Open Monthly Grand Challenge
          </Link>
        </div>
      </section>
      {(p.error || c.error || g.error) && (
        <p role="alert" className="text-sm text-danger">
          Some local records could not be read. Open that feature to review or
          reset its data.
        </p>
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {(
          [
            [
              "/discover",
              "Discover",
              `${saved.trips.length} saved package reference(s)`,
            ],
            [
              "/passport",
              "Passport",
              `${progress.districts}/77 districts · ${progress.journeys} memories`,
            ],
            [
              "/challenge",
              "Challenge",
              `${challenge.balance} local GP · ${challenge.streak}-day streak`,
            ],
            [
              "/together",
              "Together",
              `${g.data.drafts.length} private trip draft(s)`,
            ],
          ] as const
        ).map(([href, title, detail]) => (
          <Link
            key={href}
            href={href}
            className="min-w-0 rounded-control border border-border bg-home-inset p-4"
          >
            <h3 className="font-semibold text-primary">
              <T>{title}</T>
            </h3>
            <p className="mt-2 text-sm text-muted">{detail}</p>
          </Link>
        ))}
      </div>
      <section className="space-y-3">
        <h3 className="font-semibold text-primary">Next planned journey</h3>
        {next ? (
          <>
            <p className="text-sm text-muted">
              {next.title} · preferred {next.start}. Private draft, not a booked
              or confirmed journey.
            </p>
            <Link href={`/together/${next.id}`} className="home-text-link">
              Open local plan
            </Link>
          </>
        ) : plans[0] ? (
          <>
            <p className="text-sm text-muted">
              {plans[0].title} · saved trip brief, no dates or booking
              confirmed.
            </p>
            <Link href="/saved" className="home-text-link">
              Review saved planning
            </Link>
          </>
        ) : (
          <p className="text-sm text-muted">
            No upcoming journey recorded.{" "}
            <Link href="/#trip-finder" className="home-text-link">
              Create a trip brief
            </Link>
          </p>
        )}
      </section>
      <section className="space-y-3">
        <h3 className="font-semibold text-primary">Today&apos;s challenge</h3>
        <p className="text-sm text-muted">
          {challenge.history.some((a) => a.day === today)
            ? `Completed · ${challenge.today} local GP earned.`
            : "Three questions await. Untimed practice is also available."}
        </p>
        <Link href="/challenge" className="home-text-link">
          Open today&apos;s challenge
        </Link>
      </section>
      <section className="space-y-3">
        <h3 className="font-semibold text-primary">Upcoming group trips</h3>
        <p className="text-sm text-muted">
          No live memberships or departures are connected. Your Together records
          are private planning drafts.
        </p>
        <Link href="/together" className="home-text-link">
          Review local group planning
        </Link>
      </section>
      <section className="space-y-3">
        <h3 className="font-semibold text-primary">Recent local activity</h3>
        {activity.length ? (
          <ul className="space-y-3">
            {activity.map((a, i) => (
              <li key={`${a.date}-${i}`} className="text-sm">
                <Link className="home-text-link" href={a.href}>
                  {a.label}
                </Link>
                <p className="text-muted">{a.date}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted">
            Your memories, learning and plans will appear here after you record
            them.
          </p>
        )}
        <Link href="/passport" className="home-text-link">
          Travel memories
        </Link>
      </section>
      <p className="text-sm text-muted">
        Profile settings and sign-in status are handled by the secure account
        panel above. Account creation remains subject to the existing signup
        gate.
      </p>
    </section>
  );
}
