import type { Metadata } from "next";
import Link from "next/link";

import { SavedTripsPanel } from "@/components/packages/saved-trips";
import { PlanningSpace } from "@/components/discovery/planning-space";

export const metadata: Metadata = {
  title: "Saved trips",
  description:
    "Trips you saved while exploring Nepal packages, kept on this device.",
  robots: { index: false, follow: false },
};

export default function SavedTripsPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container py-12 sm:py-16"
    >
      <div className="max-w-3xl">
        <h1 className="font-display text-title font-semibold text-primary">
          Your saved trips
        </h1>
        <p className="mt-3 leading-relaxed text-muted">
          Trips you heart while browsing are kept here on this device, so you
          can come back and compare them later. Nothing is booked or requested
          by saving.
        </p>
        <SavedTripsPanel hideHeading />
        <PlanningSpace />
        <p className="mt-8 text-sm leading-relaxed text-muted">
          Looking for more ideas?{" "}
          <Link
            href="/packages"
            className="font-medium text-primary underline underline-offset-4"
          >
            Browse travel packages
          </Link>{" "}
          or{" "}
          <Link
            href="/#trip-finder"
            className="font-medium text-primary underline underline-offset-4"
          >
            create a trip brief
          </Link>
          .
        </p>
      </div>
    </main>
  );
}
