import { T } from "@/components/discovery/locale";
import Image from "next/image";
import Link from "next/link";
import { destinations } from "@/features/home/content";
import { matchesDestination, type HomeSearch } from "@/features/home/planning";
import { destinationSlug } from "@/features/search/query";
import { EmptyState } from "@/components/ui/feedback";
import { Icon } from "./icon";
import { SectionHeading } from "./section-heading";

export function DestinationGrid({ search }: { search: HomeSearch }) {
  const visible = destinations.filter((destination) =>
    matchesDestination(destination, search.q),
  );
  return (
    <section
      id="destinations"
      aria-labelledby="destinations-title"
      className="home-container pt-14 pb-16 sm:pt-16 lg:pt-20 lg:pb-24"
    >
      <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <SectionHeading
          id="destinations-title"
          eyebrow="Topography & regions"
          title="Where will Nepal take you?"
          description="From Himalayan landscapes to jungles and Newari streets. Select a destination to open package discovery and set your travel preferences."
        />
        <a href="#trip-finder" className="home-text-link shrink-0">
          Build your trip brief
          <Icon name="arrow" />
        </a>
      </div>
      {search.q && (
        <p role="status" className="mb-5 text-sm text-muted">
          {visible.length} destination{" "}
          {visible.length === 1 ? "preview" : "previews"} for “{search.q}”.{" "}
          <Link href="/#destinations" className="underline underline-offset-4">
            Clear search
          </Link>
        </p>
      )}
      {visible.length === 0 ? (
        <EmptyState
          headingAs="h3"
          title="A new direction awaits"
          description="No editorial destination preview matches that search. Try Mustang, Pokhara, Chitwan, Rara, or Bandipur."
          action={
            <Link href="/#destinations" className="home-text-link">
              <T>{"Explore all previews"}</T>
              <Icon name="arrow" />
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
          {visible.map((destination, index) => {
            const query = new URLSearchParams({
              destination: destinationSlug(destination.name),
              departure: search.hub,
              season: search.season,
              travelers: String(search.travelers),
            });
            return (
              <article
                key={destination.name}
                className={`home-destination relative flex min-h-80 flex-col justify-end overflow-hidden rounded-card bg-primary p-6 text-white shadow-card ring-1 ring-black/10 ${destination.wide ? `md:min-h-[380px] lg:min-h-[440px] ${index === 0 ? "lg:col-span-7" : "lg:col-span-5"}` : "lg:col-span-4"}`}
              >
                <Image
                  src={destination.image}
                  alt={destination.alt}
                  fill
                  sizes={
                    destination.wide
                      ? "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 60vw"
                      : "(max-width: 767px) 100vw, (max-width: 1023px) 50vw, 33vw"
                  }
                  placeholder="blur"
                  className="home-card-image object-cover"
                />
                <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,39,35,0.97),rgba(0,39,35,0.55)_45%,transparent)]" />
                <div className="relative space-y-2.5">
                  <p className="inline-flex items-center rounded-pill border border-white/25 bg-white/15 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                    {destination.region}
                  </p>
                  <h3
                    className={`font-display font-semibold ${destination.wide ? "text-[1.75rem]" : "text-xl"}`}
                  >
                    {destination.name}
                  </h3>
                  <p className="max-w-md text-sm leading-relaxed text-white/90">
                    {destination.description}
                  </p>
                  <Link
                    href={`/packages?${query.toString()}`}
                    className="home-photo-link inline-flex min-h-control max-w-full flex-wrap items-center gap-2.5 rounded text-sm font-semibold text-sand underline-offset-4 hover:underline"
                  >
                    Explore {destination.name} packages
                    <span
                      className="home-card-arrow border-white/40 bg-white/15 backdrop-blur-sm"
                      aria-hidden="true"
                    >
                      <Icon name="arrow" className="size-4" />
                    </span>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
      <p className="mt-4 text-sm text-muted">
        Explore places now. Agency offers will appear in discovery when the
        marketplace is ready.
      </p>
    </section>
  );
}
