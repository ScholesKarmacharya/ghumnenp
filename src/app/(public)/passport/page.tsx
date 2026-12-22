import type { Metadata } from "next";
import { PassportOverview } from "@/components/experiences/passport";
export const metadata: Metadata = {
  title: "Ghumne Passport",
  description: "Keep a private, self-recorded travel journal across Nepal.",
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
      <PassportOverview />
    </main>
  );
}
