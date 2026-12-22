import type { Metadata } from "next";

import { SurpriseMe } from "@/components/v5/surprise-me";

export const metadata: Metadata = {
  title: "Surprise Me — a destination, chosen for you",
  description:
    "Tell Ghumne your days, group and interests and reveal a Nepal destination that fits — editorial inspiration, honestly labelled.",
};

export default function SurpriseMePage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container py-10 sm:py-14"
    >
      <div className="mb-8 max-w-3xl">
        <p className="mb-3 text-sm font-medium text-muted">Discover</p>
        <h1 className="font-display text-title font-semibold text-primary">
          Surprise me
        </h1>
        <p className="mt-3 leading-relaxed text-muted">
          No fixed plan yet? Set your preferences and let Ghumne reveal a place
          that fits your days and interests — then explore it, save it, or
          reveal another.
        </p>
      </div>
      <SurpriseMe />
    </main>
  );
}
