import type { Metadata } from "next";
import Link from "next/link";
import { HomeSearchForm } from "@/components/discovery/home-search";
import { normalizeHomeSearch } from "@/features/home/planning";
import { destinations } from "@/features/discovery/destinations";
import { DestinationCard } from "@/components/discovery/destination-card";
import { DiscoveryCollections } from "@/components/discovery/collections";
import { T } from "@/components/discovery/locale";
import {
  EditorialPhoto,
  PhotoCredit,
} from "@/components/discovery/editorial-photo";
export const metadata: Metadata = {
  title: "Ghumne Discover",
  description:
    "Find your next Nepal adventure. Explore destination guides, prepare a trip brief and discover Ghumne's package marketplace in development.",
  alternates: { canonical: "/discover" },
};
export default function DiscoverPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="home-container v4-experience space-y-10 py-8 sm:py-12"
    >
      <header className="grid gap-7 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-4 self-center">
          <p className="text-sm font-semibold text-muted">Ghumne Discover</p>
          <h1 className="font-display text-title text-primary">
            <T>Find your next adventure.</T>
          </h1>
          <p className="max-w-reading leading-relaxed text-muted">
            From a quiet weekend to a Himalayan journey. Get to know the place,
            set your preferences and make a plan that feels like you.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/#trip-finder"
              className="home-action bg-primary text-white"
            >
              Create a personal trip brief
            </Link>
            <Link href="/packages" className="home-text-link">
              Explore package discovery
            </Link>
          </div>
          <p className="text-sm text-muted">
            Ghumne is a multi-agency marketplace in development. Live agency
            packages, matching and confirmed availability are not connected.
          </p>
        </div>
        <EditorialPhoto
          slug="mustang"
          className="aspect-[3/2] rounded-card"
          priority
          sizes="(max-width: 1023px) 100vw, 45vw"
        />
      </header>
      <PhotoCredit slug="mustang" />
      <section aria-labelledby="discover-search">
        <h2
          id="discover-search"
          className="mb-5 font-display text-heading text-primary"
        >
          Where would you like to go?
        </h2>
        <HomeSearchForm search={normalizeHomeSearch({})} />
      </section>
      <section className="space-y-6" aria-labelledby="discover-destinations">
        <div className="flex flex-wrap justify-between gap-3">
          <h2
            id="discover-destinations"
            className="font-display text-section text-primary"
          >
            A place for your next story.
          </h2>
          <Link href="/destinations" className="home-text-link">
            All destination guides
          </Link>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {destinations.slice(0, 6).map((d) => (
            <DestinationCard key={d.slug} destination={d} />
          ))}
        </div>
      </section>
      <nav
        aria-label="Discover tools"
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {(
          [
            [
              "/packages",
              "Search packages",
              "Destination, budget, dates and group preferences.",
            ],
            [
              "/packages/compare",
              "Compare packages",
              "Compare eligible offers when live inventory is ready.",
            ],
            [
              "/saved",
              "Saved trips",
              "Return to your device-local saved ideas.",
            ],
            [
              "/#travel-guides",
              "Travel inspiration",
              "Read a little before you head out.",
            ],
          ] as const
        ).map(([href, title, detail]) => (
          <Link
            key={href}
            href={href}
            className="border-l-2 border-sand p-4 hover:bg-home-inset"
          >
            <h2 className="font-display text-heading text-primary">{title}</h2>
            <p className="mt-2 text-sm text-muted">{detail}</p>
          </Link>
        ))}
      </nav>
      <DiscoveryCollections />
    </main>
  );
}
