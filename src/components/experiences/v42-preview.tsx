"use client";
import { useState } from "react";
import Link from "next/link";
import {
  V42Scenario,
  V42Home,
  V42Play,
  V42Rewards,
  V42Leaderboard,
  V42Result,
} from "./challenge-v42";
export function V42Preview({
  view,
  practice,
  kind,
}: {
  view: string;
  practice: boolean;
  kind: "daily" | "monthly";
}) {
  const [offset] = useState(
    () => Date.parse("2027-01-01T06:00:00Z") - Date.now(),
  );
  return (
    <V42Scenario now={() => Date.now() + offset}>
      <nav
        aria-label="Development Challenge scenarios"
        className="my-5 flex flex-wrap gap-4"
      >
        {["home", "play", "monthly", "rewards", "leaderboard", "result"].map(
          (v) => (
            <Link
              key={v}
              className="home-text-link"
              href={"/ui-preview/v42?view=" + v}
            >
              {v}
            </Link>
          ),
        )}
      </nav>
      {view === "play" || view === "monthly" ? (
        <V42Play
          practice={practice}
          kind={view === "monthly" ? "monthly" : kind}
        />
      ) : view === "rewards" ? (
        <V42Rewards />
      ) : view === "leaderboard" ? (
        <V42Leaderboard demonstration />
      ) : view === "result" ? (
        <V42Result kind={kind} />
      ) : (
        <V42Home />
      )}
    </V42Scenario>
  );
}
