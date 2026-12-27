import type { Metadata } from "next";
import { ChallengeRewards } from "@/components/experiences/challenge";
export const metadata: Metadata = {
  title: "Ghumne Points",
  description:
    "Device-local points history. No money, transfers or redeemable partner rewards.",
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
      <ChallengeRewards />
    </main>
  );
}
