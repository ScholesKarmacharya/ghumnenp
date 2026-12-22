import type { Metadata } from "next";
import { PassportAchievements } from "@/components/experiences/passport";
export const metadata: Metadata = {
  title: "Passport achievements",
  description:
    "Personal milestones calculated from your self-recorded local visits.",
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
      <PassportAchievements />
    </main>
  );
}
