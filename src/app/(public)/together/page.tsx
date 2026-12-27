import type { Metadata } from "next";
import { TogetherHome } from "@/components/experiences/together";
export const metadata: Metadata = {
  title: "Ghumne Together",
  description:
    "Prepare a private group trip idea. Live companion matching and departures remain unavailable.",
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
      <TogetherHome />
    </main>
  );
}
