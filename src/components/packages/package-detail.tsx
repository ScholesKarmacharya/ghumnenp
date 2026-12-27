import { T } from "@/components/discovery/locale";
import type { PublicPackage } from "@/features/packages/contracts";
import Link from "next/link";
import { ShareTools } from "@/components/discovery/share-tools";
import { detailHref, searchBase } from "@/features/packages/paths";
import {
  packageSearchHref,
  nepalToday,
  type PackageSearch,
} from "@/features/search/query";
import { Icon } from "@/components/home/icon";
import { DetailGallery } from "./detail-gallery";
import { DetailPricePanel } from "./detail-price-panel";
import {
  comparisonChoices,
  resolvedComparison,
} from "@/features/search/comparison";
import { MarketplaceLink, MarketplaceProvider } from "./marketplace-navigation";
import { DetailComparisonControls } from "./comparison-controls";
import { SaveTripAction } from "./saved-trips";
import { RecordRecentTrip } from "@/components/home/recently-viewed";
import {
  detailAlternatives,
  detailContent,
  requestedTripDates,
} from "./detail-presentation";

export function PackageDetail({
  item,
  search,
  related = [],
  demo = false,
  selected = [],
  today = nepalToday(),
}: {
  item: PublicPackage;
  search: PackageSearch;
  related?: readonly PublicPackage[];
  demo?: boolean;
  selected?: readonly PublicPackage[];
  today?: string;
}) {
  const content = detailContent(item);
  const alternatives = detailAlternatives(item.id, related);
  const dates = requestedTripDates(search);
  const linkSearch = demo
    ? {
        ...search,
        compare: resolvedComparison(search.compare, selected).map(
          ({ id }) => id,
        ),
      }
    : search;
  const detailPath = detailHref(item, search, demo).split("?")[0]!;
  return (
    <MarketplaceProvider
      search={search}
      today={today}
      demo={demo}
      comparisonEnabled={demo && !search.issues.length}
      selectedPackages={comparisonChoices(selected)}
      availableIds={[item.id, ...selected.map(({ id }) => id)]}
      detailPath={detailPath}
      resultMessage={`${linkSearch.compare.length} packages selected for comparison.`}
    >
      <main
        id="main-content"
        tabIndex={-1}
        className="home-container min-w-0 space-y-6 py-6 sm:space-y-8 sm:py-8 lg:py-10"
      >
        <RecordRecentTrip
          trip={{
            id: item.id,
            title: content.title,
            agency: content.agency,
            destinations: content.destinations,
            days: item.days,
            nights: item.nights,
            href: detailHref(item, search, demo),
          }}
        />
        <MarketplaceLink
          href={packageSearchHref(linkSearch, {}, searchBase(demo))}
          className="home-text-link"
        >
          ← Back to your search
        </MarketplaceLink>
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap gap-2 text-sm text-muted"
        >
          <Link href="/" className="underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <MarketplaceLink
            href={packageSearchHref(linkSearch, {}, searchBase(demo))}
            className="underline"
          >
            Packages
          </MarketplaceLink>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{content.title}</span>
        </nav>
        <header className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-10">
          <div className="min-w-0 space-y-4 [overflow-wrap:anywhere]">
            <p className="text-sm font-semibold tracking-wider text-muted uppercase">
              {content.destinations}
            </p>
            <h1
              id="package-detail-title"
              tabIndex={-1}
              className="max-w-4xl font-display text-[clamp(2rem,4vw,3.5rem)] leading-tight text-primary"
            >
              {content.title}
            </h1>
            <p className="text-sm text-muted">
              Agency:{" "}
              <Link
                href={`${demo ? "/ui-preview/agencies" : "/agencies"}/${item.agency.slug}`}
                className="font-semibold text-primary underline underline-offset-4"
              >
                {content.agency}
              </Link>
            </p>
            <SaveTripAction
              variant="labeled"
              trip={{
                id: item.id,
                title: content.title,
                href: detailHref(item, search, demo),
              }}
            />
            <div className="flex flex-wrap gap-x-6 gap-y-3 border-t border-border pt-4 text-sm text-muted">
              <p className="inline-flex items-start gap-2">
                <Icon name="calendar" className="mt-0.5 size-4 shrink-0" />
                {item.days} days / {item.nights} nights
              </p>
              <p className="inline-flex min-w-0 items-start gap-2">
                <Icon name="pin" className="mt-0.5 size-4 shrink-0" />
                <span>Departure: {content.origins}</span>
              </p>
            </div>
          </div>
          <div
            role="group"
            aria-label="Requested trip preferences"
            className="min-w-0 space-y-3 rounded-card border border-border bg-surface p-4 text-sm leading-relaxed text-muted shadow-card [overflow-wrap:anywhere] sm:p-5"
          >
            <p className="text-sm font-semibold text-primary">
              <T>{"Your trip preferences"}</T>
            </p>
            <p className="flex items-start gap-2">
              <Icon name="people" className="mt-0.5 size-4 shrink-0" />
              <span>
                {search.travelers}{" "}
                {search.travelers === 1 ? "traveler" : "travelers"} in your
                group
              </span>
            </p>
            {dates ? (
              <p>
                Requested departure:{" "}
                <time dateTime={dates.startsOn}>{dates.startLabel}</time>
                {dates.endsOn && (
                  <>
                    {" "}
                    · requested return:{" "}
                    <time dateTime={dates.endsOn}>{dates.endLabel}</time>
                  </>
                )}
              </p>
            ) : (
              <p>Travel dates not specified</p>
            )}
            <p>
              These are your trip preferences, not confirmed departures or a
              reservation. See the agency-reported availability information
              below.
            </p>
          </div>
        </header>
        {demo && (
          <DetailComparisonControls id={item.id} title={content.title} />
        )}
        <DetailGallery key={item.id} media={item.media} />
        {demo ? (
          <p className="text-sm text-muted">
            Public sharing is unavailable for these synthetic design fixtures.
          </p>
        ) : (
          <ShareTools path={detailHref(item, linkSearch, false)} />
        )}
        <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-10 lg:gap-y-8">
          <section
            aria-labelledby="package-overview-title"
            className="min-w-0 space-y-4 lg:col-start-1 lg:row-start-1"
          >
            <h2
              id="package-overview-title"
              className="font-display text-3xl text-primary"
            >
              The journey
            </h2>
            <p className="max-w-reading whitespace-pre-line leading-relaxed text-muted [overflow-wrap:anywhere]">
              {content.description}
            </p>
          </section>
          <DetailPricePanel item={item} search={linkSearch} demo={demo} />
          <div className="min-w-0 space-y-8 lg:col-start-1 lg:row-start-2">
            <section
              aria-labelledby="package-itinerary-title"
              className="min-w-0 space-y-5 border-t border-border pt-6"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="package-itinerary-title"
                  className="font-display text-3xl text-primary"
                >
                  <T>{"Day by day"}</T>
                </h2>
                <p className="text-sm text-muted">
                  {item.days} days / {item.nights} nights
                </p>
              </div>
              {item.itinerary.length ? (
                <ol className="space-y-3">
                  {item.itinerary.map((day) => (
                    <li
                      key={day.day}
                      className="min-w-0 rounded-card border border-border border-l-4 border-l-terracotta bg-surface p-4 shadow-sm [overflow-wrap:anywhere] sm:p-5"
                    >
                      <h3 className="font-display text-xl leading-snug text-primary">
                        Day {day.day} · {day.title}
                      </h3>
                      <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">
                        {day.notes.trim() || "Details not specified."}
                      </p>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-muted">
                  A detailed itinerary has not been provided.
                </p>
              )}
            </section>
            <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
              {(
                [
                  ["Included", content.inclusions],
                  ["Not included", content.exclusions],
                ] as const
              ).map(([label, values]) => (
                <section
                  key={label}
                  className="min-w-0 rounded-card border border-border bg-surface p-4 shadow-card [overflow-wrap:anywhere] sm:p-5"
                >
                  <h2 className="font-display text-2xl text-primary">
                    {label}
                  </h2>
                  <ul className="mt-4 list-inside list-disc space-y-2 text-sm leading-relaxed text-muted [overflow-wrap:anywhere]">
                    {values.length ? (
                      values.map((value, index) => (
                        <li key={`${index}-${value}`}>{value}</li>
                      ))
                    ) : (
                      <li>Not specified.</li>
                    )}
                  </ul>
                </section>
              ))}
            </div>
            <section
              aria-labelledby="package-practical-title"
              className="rounded-card border border-border bg-surface p-5"
            >
              <h2
                id="package-practical-title"
                className="font-display text-2xl text-primary"
              >
                <T>{"Practical details"}</T>
              </h2>
              <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                {["Accommodation", "Transportation", "Meals", "Tour guide"].map(
                  (label) => (
                    <div key={label}>
                      <dt className="font-semibold text-primary">{label}</dt>
                      <dd className="mt-1 leading-relaxed text-muted">
                        Not separately specified. Review the supplied inclusions
                        and exclusions; ask the agency before arranging travel.
                      </dd>
                    </div>
                  ),
                )}
              </dl>
            </section>
            <section
              aria-labelledby="package-conditions-title"
              className="space-y-3 border-t border-border pt-6 [overflow-wrap:anywhere]"
            >
              <h2
                id="package-conditions-title"
                className="font-display text-2xl text-primary"
              >
                <T>{"Important conditions"}</T>
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-muted">
                {content.cancellationTerms}
              </p>
              <p className="text-sm leading-relaxed text-muted">
                Searches and comparisons do not reserve seats or confirm a
                booking. Agency-reported dates and costs must be reconfirmed.
              </p>
            </section>
          </div>
        </div>
        {alternatives.length > 0 && (
          <section
            aria-labelledby="package-related-title"
            className="space-y-5 border-t border-border pt-6 sm:pt-8"
          >
            <h2
              id="package-related-title"
              className="font-display text-3xl text-primary"
            >
              Other journeys to consider
            </h2>
            <ul className="grid min-w-0 grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-4">
              {alternatives.map((alternative) => {
                const info = detailContent(alternative);
                return (
                  <li
                    key={alternative.id}
                    className="min-w-0 rounded-card border border-border bg-surface p-4 shadow-card [overflow-wrap:anywhere] sm:p-5"
                  >
                    <p className="text-sm font-medium text-muted">
                      {alternative.days} days / {alternative.nights} nights
                    </p>
                    <h3 className="mt-2 font-display text-xl leading-snug text-primary">
                      <MarketplaceLink
                        href={detailHref(alternative, linkSearch, demo)}
                        kind="detail"
                        className="inline-flex min-h-control items-center gap-3 py-2 underline-offset-4 hover:underline"
                      >
                        {info.title}
                        <Icon name="arrow" className="size-5 shrink-0" />
                      </MarketplaceLink>
                    </h3>
                    <p className="mt-2 text-sm font-semibold text-primary">
                      {info.agency}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {info.destinations}
                    </p>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </main>
    </MarketplaceProvider>
  );
}
