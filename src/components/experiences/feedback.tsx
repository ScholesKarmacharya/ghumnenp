"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
export function ExperienceLoading() {
  return (
    <main id="main-content" tabIndex={-1} className="home-container py-12">
      <p role="status" className="text-sm text-muted">
        Preparing your Ghumne experience…
      </p>
      <div
        aria-hidden="true"
        className="mt-6 h-40 rounded-card bg-home-inset"
      />
    </main>
  );
}
export function ExperienceError({ reset }: { reset: () => void }) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container space-y-5 py-12"
    >
      <h1 className="font-display text-title text-primary">
        This page could not be opened.
      </h1>
      <p className="text-muted">
        No hosted action was submitted. Your stored local records have not been
        intentionally changed. Try reopening the page.
      </p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={reset}>Try opening again</Button>
        <Link href="/discover" className="home-text-link">
          Return to Discover
        </Link>
      </div>
    </main>
  );
}
