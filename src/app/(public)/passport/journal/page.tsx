import type { Metadata } from "next";

import { TravelJournal } from "@/components/v5/travel-journal";

export const metadata: Metadata = {
  title: "Travel Journal",
  description:
    "Your private travel memories across Nepal — timeline, photographs and companions, kept on this device.",
  robots: { index: false, follow: false },
};

export default function TravelJournalPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container py-10 sm:py-14"
    >
      <div className="mb-8 max-w-3xl">
        <p className="mb-3 text-sm font-medium text-muted">Passport</p>
        <h1 className="font-display text-title font-semibold text-primary">
          Travel Journal
        </h1>
        <p className="mt-3 leading-relaxed text-muted">
          Your journeys, in your words. Memories stay private on this device and
          never award a verified Passport stamp by themselves.
        </p>
      </div>
      <TravelJournal />
    </main>
  );
}
