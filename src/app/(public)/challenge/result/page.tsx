import type { Metadata } from "next";
import { ChallengeResult } from "@/components/experiences/challenge";
export const metadata: Metadata = {
  title: "Your Challenge result",
  description: "Review your local challenge answers and their sources.",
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
      <ChallengeResult />
    </main>
  );
}
