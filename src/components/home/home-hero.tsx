import Image from "next/image";
import Link from "next/link";
import { destinations, heroImage } from "@/features/home/content";
import { hubs, seasons, type HomeSearch } from "@/features/home/planning";
import { destinationSlug } from "@/features/search/query";
import { Icon } from "./icon";

export function HomeHero({ search }: { search: HomeSearch }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative flex flex-col justify-between bg-primary text-white lg:min-h-[862px]"
    >
      <div className="absolute inset-0 overflow-hidden">
        <Image
          src={heroImage}
          alt="Sunset over the Himalayan ridges of Langtang National Park, Nepal"
          fill
          sizes="100vw"
          fetchPriority="high"
          loading="eager"
          placeholder="blur"
          className="home-hero-image object-cover object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,39,35,0.98),rgba(0,39,35,0.62)_52%,rgba(0,39,35,0.32)),linear-gradient(90deg,rgba(0,39,35,0.82)_0%,rgba(0,39,35,0.25)_55%,rgba(0,39,35,0.45))]" />
      </div>
      <div className="relative mx-auto flex w-full max-w-home flex-1 items-center px-5 py-12 sm:py-16 lg:px-12 lg:pt-36 lg:pb-24">
        <div className="max-w-[46rem] space-y-5">
          <h1
            id="hero-title"
            className="home-hero-entrance font-display text-[clamp(2.5rem,5.5vw,4.25rem)] leading-[1.05] font-semibold tracking-[-0.02em]"
          >
            Your next story starts in Nepal.
          </h1>
          <p className="home-hero-entrance home-hero-description max-w-xl text-base leading-[1.65] text-white/90 lg:text-lg">
            Discover Nepal and create a personal trip brief today. We’re
            building a marketplace to discover and compare travel packages from
            multiple agencies. Live offers and agency matching are not available
            yet.
          </p>
          <div className="home-hero-entrance home-hero-actions flex flex-wrap gap-4 pt-3">
            <a
              href="#trip-finder"
              className="home-action home-planning-link home-photo-link border border-transparent bg-white px-7 text-primary shadow-lg hover:bg-sand"
            >
              Create your trip brief
              <Icon name="diagonal" />
            </a>
            <a
              href="/packages"
              className="home-action home-photo-link border border-white/40 bg-white/10 px-7 text-white backdrop-blur-sm hover:bg-white/20"
            >
              <Icon name="tune" />
              Explore package discovery
            </a>
          </div>
          <p className="home-hero-entrance max-w-xl text-sm leading-relaxed text-white/85">
            New to Ghumne? Search below to explore packages, or build a trip
            brief to shape your own journey — both take about a minute.
          </p>
        </div>
      </div>
      <div className="relative z-10 mx-auto -mb-6 w-full max-w-home px-5 lg:-mb-12 lg:px-12">
        <form
          data-home-search
          action="/packages"
          method="get"
          aria-label="Search agency packages"
          className="rounded-2xl bg-surface p-3 text-foreground shadow-lift ring-1 ring-black/10 lg:p-4"
        >
          <div className="grid items-end gap-x-2 gap-y-1 min-[360px]:grid-cols-2 lg:grid-cols-[2fr_1.15fr_1.15fr_1fr_auto] lg:gap-2">
            <div className="home-search-field min-[360px]:col-span-2 lg:col-span-1">
              <label htmlFor="home-destination">Destination</label>
              <div>
                <Icon name="pin" />
                <input
                  id="home-destination"
                  name="destination"
                  type="search"
                  maxLength={100}
                  defaultValue={search.q}
                  placeholder="Where to? e.g. Mustang, Pokhara…"
                />
              </div>
            </div>
            <div className="home-search-field">
              <label htmlFor="home-hub">Starting hub</label>
              <div>
                <Icon name="compass" />
                <select
                  id="home-hub"
                  name="departure"
                  defaultValue={search.hub}
                >
                  {hubs.map((hub) => (
                    <option key={hub}>{hub}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="home-search-field">
              <label htmlFor="home-season">Season preference</label>
              <div>
                <Icon name="calendar" />
                <select
                  id="home-season"
                  name="season"
                  defaultValue={search.season}
                >
                  {seasons.map((season) => (
                    <option key={season}>{season}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="home-search-field">
              <label htmlFor="home-travelers">Travelers</label>
              <div>
                <Icon name="people" />
                <input
                  id="home-travelers"
                  name="travelers"
                  type="number"
                  min={1}
                  max={10000}
                  required
                  defaultValue={search.travelers}
                />
              </div>
            </div>
            <button
              type="submit"
              className="home-action w-full bg-primary px-7 text-white hover:bg-primary-hover"
            >
              <Icon name="search" />
              Search
            </button>
          </div>
          <p className="mt-3 border-t border-border px-2 pt-3 text-sm leading-relaxed text-muted">
            Set discovery preferences. Season is a preference, not an
            availability check.
          </p>
          <div
            className="mt-3 flex flex-wrap items-center gap-2 px-2"
            aria-label="Popular destinations"
          >
            <span className="text-sm font-medium text-muted">Popular</span>
            {destinations.map((destination) => {
              const query = new URLSearchParams({
                destination: destinationSlug(destination.name),
                departure: search.hub,
                season: search.season,
                travelers: String(search.travelers),
              });
              return (
                <Link
                  key={destination.name}
                  href={`/packages?${query.toString()}`}
                  aria-label={`Search packages for ${destination.name}`}
                  className="inline-flex min-h-control items-center rounded-pill border border-border bg-home-inset px-3.5 py-1.5 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-surface"
                >
                  {destination.name}
                </Link>
              );
            })}
          </div>
        </form>
      </div>
    </section>
  );
}
