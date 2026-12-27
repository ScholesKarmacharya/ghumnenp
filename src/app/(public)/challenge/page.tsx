import type { Metadata } from "next";
import { ChallengeHome } from "@/components/experiences/challenge";
export const metadata: Metadata = {
  title: "Ghumne Challenge",
  description:
    "Five daily travel questions and device-local learning progress.",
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
      <ChallengeHome />
    </main>
  );
}
