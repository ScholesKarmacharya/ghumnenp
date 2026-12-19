import Link from "next/link";
import type {
  SearchResult,
  PublicPackage,
} from "@/features/packages/contracts";
import { searchBase } from "@/features/packages/paths";
import { packageSearchHref, type PackageSearch } from "@/features/search/query";
import { nepalToday } from "@/features/search/query";
import {
  packagePlannerHandoff,
  filterResetHelp,
} from "@/features/search/filter-form";
import type { SearchInput } from "@/features/home/planning";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { SearchControls } from "./search-controls";
import { PackageCard } from "./package-card";
import { ComparisonLink, ComparisonSelection } from "./comparison-controls";
import { SavedTripsPanel } from "./saved-trips";
import { comparisonChoices } from "@/features/search/comparison";
import { AppliedFilterChips } from "./applied-filter-chips";
import { placeLabel, sortLabels } from "@/features/search/applied-filters";
import { Icon } from "@/components/home/icon";
import {
  MarketplaceProvider,
  MarketplaceLink,
  ClearFiltersAction,
} from "./marketplace-navigation";

export function SearchPage({
  search,
  result,
  demo = false,
  input,
  today = nepalToday(),
  selected = [],
}: {
  search: PackageSearch;
  result: SearchResult;
  demo?: boolean;
  input?: SearchInput;
  today?: string;
  selected?: readonly PublicPackage[];
}) {
  const title = search.destination
    ? `${search.destination.replaceAll("-", " ")} journeys`
    : "Find your next Nepal journey";
  const base = searchBase(demo);
  const handoff = packagePlannerHandoff(search);
  const resultMessage =
    result.status === "ready"
      ? `${result.total} matching packages.`
      : result.status === "unavailable"
        ? "Live agency packages are not available yet."
        : result.status === "invalid"
          ? "Check your search preferences."
          : "Packages could not be loaded.";
  return (
    <MarketplaceProvider
      search={search}
      demo={demo}
      input={input}
      today={today}
      comparisonEnabled={result.status === "ready"}
      selectedPackages={comparisonChoices(selected)}
      availableIds={
        result.status === "ready"
          ? [...result.items, ...result.sponsored, ...selected].map(
              ({ id }) => id,
            )
          : []
      }
      resultMessage={resultMessage}
    >
      <main id="main-content" tabIndex={-1} className="min-w-0 pb-16">
        <div className="border-b border-border bg-surface py-8 sm:py-10">
          <div className="home-container">
            <p className="mb-3 text-sm font-medium text-muted">
              Discover · Compare · Plan
            </p>
            <h1 className="max-w-3xl font-display text-[clamp(2rem,3vw,2.75rem)] leading-tight text-primary capitalize">
              {title}
            </h1>
            <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted sm:text-base">
              {result.status === "unavailable"
                ? "Live agency packages are not available yet. Set your preferences here, then create a personal trip brief to continue planning."
                : "Explore destinations, compare whole-group package charges and keep the details that matter in view."}
            </p>
            <div
              aria-label="Your trip context"
              className="mt-6 flex flex-wrap gap-2.5 text-sm font-medium"
            >
              <p className="inline-flex items-center gap-2 rounded-pill border border-border bg-home-inset px-3.5 py-2">
                <Icon name="people" className="size-4 text-primary" />
                {search.travelers}{" "}
                {search.travelers === 1 ? "traveler" : "travelers"}
              </p>
              <p className="inline-flex items-center gap-2 rounded-pill border border-border bg-home-inset px-3.5 py-2">
                <Icon name="pin" className="size-4 text-primary" />
                {search.departure
                  ? `From ${placeLabel(search.departure)}`
                  : "Any departure city"}
              </p>
              <p className="inline-flex items-center gap-2 rounded-pill border border-border bg-home-inset px-3.5 py-2">
                <Icon name="calendar" className="size-4 text-primary" />
                {search.startsOn || "Dates to be decided"}
              </p>
            </div>
            {search.season && (
              <p className="mt-2 text-sm text-muted">
                Season preference: {search.season}. Exact dates are needed for
                agency-reported availability.
              </p>
            )}
          </div>
        </div>
        <div className="home-container mt-6 grid min-w-0 grid-cols-1 items-start gap-6 lg:mt-8 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-8">
          <SearchControls />
          <div className="min-w-0 space-y-6" aria-label="Package results">
            <div className="space-y-4 rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2
                    id="package-results-title"
                    tabIndex={-1}
                    className="font-display text-2xl text-primary focus-visible:rounded-control"
                  >
                    {result.status === "ready"
                      ? `${result.total} matching ${result.total === 1 ? "package" : "packages"}`
                      : "Travel packages"}
                  </h2>
                  {result.status === "ready" && result.total > 0 && (
                    <p className="mt-1 text-sm text-muted">
                      Page {result.page} of {result.pages} · Sorted by{" "}
                      {sortLabels[search.sort].toLowerCase()}
                    </p>
                  )}
                </div>
                <ComparisonLink />
              </div>
              <AppliedFilterChips />
              <ComparisonSelection />
              <SavedTripsPanel compact />
            </div>
            {result.status === "unavailable" && (
              <div className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-primary [&_section]:py-0">
                <div
                  aria-hidden="true"
                  className="mb-5 inline-flex size-12 items-center justify-center rounded-xl bg-primary text-white shadow-sm"
                >
                  <Icon name="compass" className="size-6" />
                </div>
                <EmptyState
                  title="A marketplace taking shape"
                  description={result.message}
                  action={
                    <Link
                      href={handoff.href}
                      className="home-action bg-primary text-white"
                    >
                      Create a personal trip brief
                    </Link>
                  }
                />
                <p className="mt-4 text-sm text-muted">
                  Your supported destination, group, starting hub and season
                  preferences carry into the brief. No agency match, quote or
                  booking is created.
                </p>
                {handoff.unsupportedDeparture && (
                  <p className="mt-3 text-sm text-muted">
                    The trip finder supports Kathmandu, Pokhara, Biratnagar or a
                    custom route. Your departure city is not one of its preset
                    hubs; choose your starting hub there.
                  </p>
                )}
                <div
                  className="mt-6 flex flex-wrap items-center gap-2 border-t border-border pt-5"
                  aria-label="Popular destinations"
                >
                  <span className="text-sm font-medium text-muted">
                    Popular right now:
                  </span>
                  {(
                    [
                      ["mustang", "Mustang"],
                      ["pokhara", "Pokhara"],
                      ["chitwan", "Chitwan"],
                      ["rara", "Rara Lake"],
                      ["bandipur", "Bandipur"],
                    ] as const
                  ).map(([slug, label]) => (
                    <Link
                      key={slug}
                      href={packageSearchHref(
                        search,
                        { destination: slug, page: 1 },
                        base,
                      )}
                      className="inline-flex min-h-control items-center rounded-pill border border-border bg-home-inset px-3.5 py-1.5 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-surface"
                    >
                      {label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {result.status === "invalid" && (
              <ErrorState
                title="Check your search preferences"
                description={result.issues.join(" ")}
                action={
                  <Link href={base} className="home-text-link">
                    Start a new search
                  </Link>
                }
              />
            )}
            {result.status === "error" && (
              <ErrorState
                title="Packages couldn’t be loaded"
                description={result.message}
                action={
                  <Link
                    href={packageSearchHref(search, {}, base)}
                    className="home-text-link"
                  >
                    Try this search again
                  </Link>
                }
              />
            )}
            {result.status === "ready" && (
              <>
                {result.sponsored.length > 0 && (
                  <section
                    aria-label="Sponsored packages"
                    className="space-y-4"
                  >
                    <h2 className="font-display text-xl text-primary">
                      Sponsored
                    </h2>
                    <p className="text-sm text-muted">
                      Sponsored placements are separate from your selected sort
                      order.
                    </p>
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                      {result.sponsored.map((item) => (
                        <PackageCard
                          key={`sponsored-${item.id}`}
                          item={item}
                          search={search}
                          demo={demo}
                          placement
                        />
                      ))}
                    </div>
                  </section>
                )}
                {result.total === 0 ? (
                  <div className="rounded-card border border-border bg-surface p-5 shadow-card sm:p-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:text-primary [&_section]:py-0">
                    <EmptyState
                      title="No packages match these preferences"
                      description="Try different dates, a wider budget or another departure city. You can also build a personal trip brief."
                      action={
                        <>
                          <ClearFiltersAction />
                          <Link href={handoff.href} className="home-text-link">
                            Plan your own journey
                          </Link>
                          <p className="w-full text-sm text-muted">
                            {filterResetHelp}
                          </p>
                        </>
                      }
                    />
                  </div>
                ) : (
                  <div
                    className="grid grid-cols-1 gap-5 md:grid-cols-2"
                    aria-label="Organic package results"
                  >
                    {result.items.map((item) => (
                      <PackageCard
                        key={item.id}
                        item={item}
                        search={search}
                        demo={demo}
                      />
                    ))}
                  </div>
                )}
                {result.pages > 1 && (
                  <nav
                    aria-label="Package pages"
                    className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-border bg-surface p-4 shadow-card"
                  >
                    {result.page > 1 ? (
                      <MarketplaceLink
                        href={packageSearchHref(
                          search,
                          { page: result.page - 1 },
                          base,
                        )}
                        className="home-text-link"
                      >
                        Previous page
                      </MarketplaceLink>
                    ) : (
                      <span />
                    )}
                    <p className="text-sm text-muted">
                      Page {result.page} of {result.pages}
                    </p>
                    {result.page < result.pages ? (
                      <MarketplaceLink
                        href={packageSearchHref(
                          search,
                          { page: result.page + 1 },
                          base,
                        )}
                        className="home-text-link"
                      >
                        Next page
                      </MarketplaceLink>
                    ) : (
                      <span />
                    )}
                  </nav>
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </MarketplaceProvider>
  );
}
