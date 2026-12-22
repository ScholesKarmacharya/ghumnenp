import type { Metadata } from "next";
import { ChallengePlay } from "@/components/experiences/challenge";
export const metadata: Metadata = {
  title: "Play Ghumne Challenge",
  description:
    "Timed local daily challenge or accessible zero-point untimed practice.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = await searchParams;
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container v4-experience py-8 sm:py-12"
    >
      <ChallengePlay
        key={q.practice === "1" ? "practice" : "daily"}
        practice={q.practice === "1"}
      />
    </main>
  );
}
