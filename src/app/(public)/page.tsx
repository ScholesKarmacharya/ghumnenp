import type { Metadata } from "next";
import { HomeHero } from "@/components/home/home-hero";
import { ExperienceEntries } from "@/components/experiences/entry-cards";
import { RecentlyViewed } from "@/components/home/recently-viewed";
import { DestinationGrid } from "@/components/home/destination-grid";
import { PackageShowcase } from "@/components/home/package-showcase";
import { TripFinder } from "@/components/home/trip-finder";
import { ValuePillars } from "@/components/home/value-pillars";
import { TravelStories } from "@/components/home/travel-stories";
import { AgencySection } from "@/components/home/agency-section";
import { DuoPromo } from "@/components/home/duo-promo";
import { HomeEnhancements } from "@/components/home/home-enhancements";
import { journeyPreviews } from "@/features/home/content";
import {
  normalizePlannerPreferences,
  type SearchInput,
} from "@/features/home/planning";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  title: "Discover Nepal. Plan your journey.",
  description:
    "Create a personal trip brief and discover Nepal with Ghumne, a multi-agency travel marketplace in development. Live agency offers are not available yet.",
  openGraph: {
    title: "Ghumne — Your next story starts in Nepal",
    description:
      "Discover places. Explore journey ideas. Shape your own trip to Nepal.",
    type: "website",
    images: [
      {
        url: "/images/home/langtang-sunset.webp",
        alt: "Sunset over the Himalayan ridges of Langtang National Park, Nepal",
      },
    ],
  },
};

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<SearchInput>;
}) {
  const search = normalizePlannerPreferences(await searchParams);
  return (
    <main id="main-content" tabIndex={-1}>
      <HomeHero search={search} />
      <ExperienceEntries />
      <RecentlyViewed />
      <DestinationGrid search={search} />
      <PackageShowcase items={journeyPreviews} search={search} />
      <TripFinder key={JSON.stringify(search)} search={search} />
      <ValuePillars />
      <TravelStories />
      <DuoPromo />
      <AgencySection />
      <HomeEnhancements key={`home-effects:${JSON.stringify(search)}`} />
    </main>
  );
}
