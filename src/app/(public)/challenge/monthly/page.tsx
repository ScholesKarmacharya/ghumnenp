import type { Metadata } from "next";
import { ChallengePlay } from "@/components/experiences/challenge";
export const metadata: Metadata = {
  title: "Monthly Grand Challenge",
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
      <ChallengePlay kind="monthly" practice={false} />
    </main>
  );
}
