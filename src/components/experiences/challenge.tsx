"use client";
import Link from "next/link";
import { useNepalDay } from "./nepal-day";
import { activeV42, activationDay } from "@/features/experiences/challenge-v42";
import {
  ChallengeHome as LegacyHome,
  ChallengePlay as LegacyPlay,
  ChallengeResult as LegacyResult,
  ChallengeRewards as LegacyRewards,
  ChallengeLeaderboard as LegacyLeaderboard,
} from "./challenge-v41";
import {
  V42Home,
  V42Play,
  V42Result,
  V42Rewards,
  V42Leaderboard,
} from "./challenge-v42";
export { useChallenge } from "./challenge-v41";
export function ChallengeHome() {
  const day = useNepalDay();
  return activeV42(day) ? (
    <V42Home />
  ) : (
    <>
      <aside className="mb-6 border-l-4 border-terracotta bg-home-inset p-4 text-sm leading-relaxed text-muted">
        Five-question daily scoring and Reward Tiers 3, 2 and 1 begin{" "}
        {activationDay}, Nepal time. This season keeps its existing rules and
        scores.{" "}
        <Link className="home-text-link" href="/challenge/play?practice=1">
          Try five-question untimed practice
        </Link>
        .
      </aside>
      <LegacyHome />
    </>
  );
}
export function ChallengePlay({
  practice = false,
  kind = "daily",
}: {
  practice?: boolean;
  kind?: "daily" | "monthly";
}) {
  const day = useNepalDay();
  return practice || activeV42(day) ? (
    <V42Play practice={practice} kind={kind} />
  ) : (
    <LegacyPlay practice={false} kind={kind} />
  );
}
export function ChallengeResult() {
  const day = useNepalDay();
  return activeV42(day) ? <V42Result /> : <LegacyResult />;
}
export function ChallengeRewards() {
  const day = useNepalDay();
  return activeV42(day) ? <V42Rewards /> : <LegacyRewards />;
}
export function ChallengeLeaderboard() {
  const day = useNepalDay();
  return activeV42(day) ? <V42Leaderboard /> : <LegacyLeaderboard />;
}
