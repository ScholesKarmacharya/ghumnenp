import type { Metadata } from "next";
import { ChallengeLeaderboard } from "@/components/experiences/challenge";
export const metadata: Metadata = {
  title: "Challenge rankings",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default function Page() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container v4-experience py-8 sm:py-12"
    >
      <ChallengeLeaderboard />
    </main>
  );
}
