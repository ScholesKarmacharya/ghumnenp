import { T } from "@/components/discovery/locale";
import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = {
  title: "Travel agency discovery",
  description:
    "Learn about Ghumne agency discovery. Published agency profiles will appear when the verified marketplace integration is ready.",
  alternates: { canonical: "/agencies" },
};
export default function AgenciesPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container space-y-8 py-12 sm:py-16"
    >
      <header className="max-w-3xl space-y-4">
        <p className="text-sm text-muted">
          Many perspectives. Your own journey.
        </p>
        <h1 className="font-display text-[clamp(2rem,5vw,4rem)] leading-tight text-primary">
          Meet the people behind the journey.
        </h1>
        <p className="leading-relaxed text-muted">
          Ghumne is being built to help you discover and compare travel packages
          from multiple agencies in Nepal.
        </p>
      </header>
      <section
        aria-labelledby="agency-unavailable-title"
        className="max-w-reading space-y-4 rounded-card border border-border bg-surface p-6 shadow-card sm:p-10"
      >
        <h2
          id="agency-unavailable-title"
          className="font-display text-2xl text-primary"
        >
          Agency profiles are not live yet
        </h2>
        <p className="leading-relaxed text-muted">
          Public agency data and its review process are not connected. No
          agencies, verification claims, contacts or ratings are listed here.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/destinations"
            className="home-action bg-primary text-white"
          >
            Explore destinations
          </Link>
          <Link
            href="/#trip-finder"
            className="home-action border border-border-strong text-primary"
          >
            <T>{"Create a trip brief"}</T>
          </Link>
        </div>
      </section>
      <section className="max-w-reading space-y-3">
        <h2 className="font-display text-2xl text-primary">
          A considered comparison
        </h2>
        <p className="leading-relaxed text-muted">
          When eligible agency offers become available, compare the actual
          itinerary, total group charges, exclusions and confirmation
          requirements. A listing or a saved selection is not a booking or a
          guarantee.
        </p>
      </section>
    </main>
  );
}
