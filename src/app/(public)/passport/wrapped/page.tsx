import type { Metadata } from "next";

import { WrappedViewer } from "@/components/v5/wrapped-viewer";

export const metadata: Metadata = {
  title: "Ghumne Wrapped",
  description:
    "Your Nepal travel story — districts, journeys, challenges and memories, recapped from your own records.",
  robots: { index: false, follow: false },
};

export default function WrappedPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container py-10 sm:py-14"
    >
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <p className="mb-3 text-sm font-medium text-muted">Passport</p>
        <h1 className="font-display text-title font-semibold text-primary">
          Ghumne Wrapped
        </h1>
        <p className="mt-3 leading-relaxed text-muted">
          A short story from your own records — self-recorded journeys are
          labelled as such, and anything without data is simply left out.
        </p>
      </div>
      <WrappedViewer />
    </main>
  );
}
