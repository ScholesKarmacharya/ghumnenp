import Link from "next/link";
import type { PublicPackage } from "@/features/packages/contracts";
import { detailHref, searchBase } from "@/features/packages/paths";
import {
  packageSearchHref,
  nepalToday,
  type PackageSearch,
} from "@/features/search/query";
import { packagePlannerHandoff } from "@/features/search/filter-form";
import {
  comparisonChoices,
  resolvedComparison,
} from "@/features/search/comparison";
import { placeLabel } from "@/features/search/applied-filters";
import { MarketplaceProvider, MarketplaceLink } from "./marketplace-navigation";
import {
  ComparisonLink,
  OmittedComparisonNotice,
  RemoveComparisonAction,
} from "./comparison-controls";
import { ComparisonMatrix } from "./comparison-matrix";
import { ComparisonShare } from "./comparison-share";
import { Icon } from "@/components/home/icon";

export function ComparisonPage({
  items,
  search,
  demo = false,
  unavailable = false,
  error = false,
  today = nepalToday(),
}: {
  items: readonly PublicPackage[];
  search: PackageSearch;
  demo?: boolean;
  unavailable?: boolean;
  error?: boolean;
  today?: string;
}) {
  const enabled = !unavailable && !error && !search.issues.length;
  const eligible = enabled ? resolvedComparison(search.compare, items) : [];
  const effectiveSearch = enabled
    ? { ...search, compare: eligible.map(({ id }) => id) }
    : search;
  const back = packageSearchHref(effectiveSearch, {}, searchBase(demo));
  const handoff = packagePlannerHandoff(search);
  const message = enabled
    ? `${eligible.length} packages selected for comparison.`
    : "Live package comparison is not available.";
  return (
    <MarketplaceProvider
      search={search}
      demo={demo}
      today={today}
      comparisonPage
      comparisonEnabled={enabled}
      selectedPackages={comparisonChoices(eligible)}
      availableIds={eligible.map(({ id }) => id)}
      resultMessage={message}
    >
      <main
        id="main-content"
        tabIndex={-1}
        className="home-container min-w-0 space-y-6 py-6 sm:space-y-8 sm:py-8"
      >
        <MarketplaceLink href={back}>← Back to your search</MarketplaceLink>
        <div className="space-y-4 border-b border-border pb-6">
          <p className="text-sm font-medium text-muted">Consider the details</p>
          <h1
            id="comparison-title"
            tabIndex={-1}
            className="font-display text-[clamp(2rem,4vw,3rem)] leading-tight text-primary"
          >
            Compare your journeys
          </h1>
          <p className="max-w-3xl leading-relaxed text-muted">
            {unavailable
              ? "Live agency comparisons are not available yet. Your search preferences are preserved; you can continue planning with a personal trip brief."
              : "Compare up to four eligible packages for the same group and requested dates. Unavailable selections are omitted; saving a selection never reserves a place or locks a price."}
          </p>
          <div
            aria-label="Comparison trip preferences"
            className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted"
          >
            <p className="inline-flex items-center gap-2">
              <Icon name="people" className="size-4" />
              {search.travelers}{" "}
              {search.travelers === 1 ? "traveler" : "travelers"}
            </p>
            {search.destination && (
              <p>Search destination: {placeLabel(search.destination)}</p>
            )}
            <p>
              {search.startsOn
                ? `Requested departure: ${search.startsOn}${search.endsOn ? ` · return ${search.endsOn}` : ""}`
                : "Travel dates not specified"}
            </p>
            {search.season && <p>Season preference: {search.season}</p>}
          </div>
          <p className="text-sm text-muted">
            {enabled
              ? "Destination, budget and style filters remain saved for your search. They do not hide shortlisted routes here; group size, exact dates and public eligibility are rechecked."
              : "Saving a selection does not reserve a place, confirm availability or lock a price."}
          </p>
        </div>
        <div className="space-y-4 rounded-card border border-border bg-surface p-4 shadow-card sm:p-5">
          <ComparisonLink />
          <OmittedComparisonNotice />
          <ComparisonShare />
        </div>
        {!enabled ? (
          <section
            aria-label="Comparison unavailable"
            className="space-y-4 rounded-card border border-border bg-surface p-5 shadow-card sm:p-8"
          >
            <span className="inline-flex size-12 items-center justify-center rounded-xl bg-primary text-white shadow-sm">
              <Icon name="compare" className="size-6" />
            </span>
            <h2 className="font-display text-2xl text-primary">
              {search.issues.length
                ? "Check your comparison preferences"
                : error
                  ? "Comparison could not be loaded"
                  : "A considered choice starts with real details"}
            </h2>
            <p
              role="status"
              className="max-w-reading leading-relaxed text-muted"
            >
              {search.issues.length
                ? search.issues.join(" ")
                : error
                  ? "We could not recheck these selections. Return to your search and try again; no packages have been reserved."
                  : "Package comparison is being prepared. Published package information is not available yet."}
            </p>
            <div className="flex flex-wrap gap-3">
              <MarketplaceLink
                href={back}
                className="home-action bg-primary text-white"
              >
                Refine your search
              </MarketplaceLink>
              <Link
                href={handoff.href}
                className="home-action border border-border-strong text-primary"
              >
                Create a personal trip brief
              </Link>
            </div>
            <p className="text-sm text-muted">
              The brief carries supported destination, group, starting hub and
              season preferences. It does not create an agency match, quote or
              booking.
            </p>
          </section>
        ) : eligible.length < 2 ? (
          <section
            aria-label="Choose packages to compare"
            className="space-y-5 rounded-card border border-border bg-surface p-5 shadow-card sm:p-8"
          >
            <h2 className="font-display text-2xl text-primary">
              Build your shortlist
            </h2>
            <p role="status" className="text-muted">
              Select at least two eligible packages to compare. Up to four can
              be viewed together.
            </p>
            {eligible.map((item, index) => (
              <div
                key={item.id}
                className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-control bg-home-inset p-4"
              >
                <div className="min-w-0 [overflow-wrap:anywhere]">
                  <h3 className="font-display text-xl text-primary">
                    <MarketplaceLink
                      href={detailHref(item, effectiveSearch, demo)}
                      kind="detail"
                      className="underline underline-offset-4"
                    >
                      {item.title}
                    </MarketplaceLink>
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    {item.agency.name || "Agency not specified"}
                  </p>
                </div>
                <RemoveComparisonAction
                  id={item.id}
                  title={item.title}
                  index={index}
                />
              </div>
            ))}
            <MarketplaceLink
              href={back}
              className="home-action bg-primary text-white"
            >
              Find packages to compare
            </MarketplaceLink>
          </section>
        ) : (
          <ComparisonMatrix
            items={eligible}
            search={effectiveSearch}
            demo={demo}
          />
        )}
      </main>
    </MarketplaceProvider>
  );
}
