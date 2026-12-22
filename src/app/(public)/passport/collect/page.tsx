import type { Metadata } from "next";
import { CollectStamp } from "@/components/experiences/stamp-collection";
export const metadata: Metadata = {
  title: "Collect a stamp",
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
      <CollectStamp development={process.env.NODE_ENV === "development"} />
    </main>
  );
}
