import type { Metadata } from "next";
import { DistrictDirectory } from "@/components/experiences/passport";
export const metadata: Metadata = {
  title: "Explore Nepal districts",
  description:
    "A sourced, accessible directory of all seven provinces and 77 districts.",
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
      <DistrictDirectory />
    </main>
  );
}
