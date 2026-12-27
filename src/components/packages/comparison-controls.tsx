"use client";
import { packageSearchHref } from "@/features/search/query";
import { compareBase } from "@/features/packages/paths";
import { comparisonLimit } from "@/features/search/comparison";
import { MarketplaceLink, useMarketplace } from "./marketplace-navigation";
export function CompareAction({
  id,
  title,
  detail = false,
}: {
  id: string;
  title: string;
  detail?: boolean;
}) {
  const { search, pending, toggleCompare, comparisonEnabled } =
      useMarketplace(),
    selected = search.compare.includes(id),
    full = !selected && search.compare.length >= comparisonLimit;
  return (
    <button
      type="button"
      disabled={pending || full || !comparisonEnabled}
      onClick={() => toggleCompare(id)}
      aria-pressed={selected}
      aria-label={
        detail
          ? `${selected ? "Remove from" : "Add to"} Compare: ${title}`
          : `${selected ? "Remove" : "Compare"} ${title}`
      }
      aria-describedby={detail && full ? "detail-comparison-limit" : undefined}
      className="home-text-link disabled:cursor-wait disabled:opacity-60"
    >
      {full
        ? "Four selected · remove one"
        : selected
          ? detail
            ? "Remove from Compare"
            : "✓ Selected"
          : detail
            ? "Add to Compare"
            : "Compare"}
    </button>
  );
}
export function DetailComparisonControls({
  id,
  title,
}: {
  id: string;
  title: string;
}) {
  const { comparisonEnabled, search } = useMarketplace();
  if (!comparisonEnabled) return null;
  const full =
    search.compare.length >= comparisonLimit && !search.compare.includes(id);
  return (
    <section
      aria-label="Package comparison controls"
      className="min-w-0 space-y-3 rounded-card border border-border bg-surface p-4 text-sm shadow-card sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <CompareAction id={id} title={title} detail />
        <ComparisonLink />
      </div>
      {full && (
        <p id="detail-comparison-limit" className="text-muted">
          All four comparison slots are filled. Remove a selected package before
          adding this journey.
        </p>
      )}
      <ComparisonSelection />
    </section>
  );
}
export function ComparisonLink() {
  const {
    search,
    demo,
    pending,
    comparisonEnabled,
    clearComparison,
    omittedSelections,
    comparisonPage,
  } = useMarketplace();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
      {!comparisonEnabled ? (
        <p className="text-muted">
          Live package comparison is not available yet.
        </p>
      ) : comparisonPage ? (
        <p className="font-semibold text-primary">
          {search.compare.length} of {comparisonLimit} packages selected
        </p>
      ) : search.compare.length < 2 ? (
        <p className="text-muted">
          Select at least two packages to compare ({search.compare.length}/4).
        </p>
      ) : (
        <MarketplaceLink
          href={packageSearchHref(search, {}, compareBase(demo))}
          kind="comparison"
        >
          Compare selected ({search.compare.length}/4)
        </MarketplaceLink>
      )}
      {(search.compare.length > 0 || omittedSelections > 0) && (
        <button
          type="button"
          disabled={pending}
          onClick={clearComparison}
          className="home-text-link disabled:opacity-60"
        >
          Clear comparison
        </button>
      )}
    </div>
  );
}

export function RemoveComparisonAction({
  id,
  title,
  index,
}: {
  id: string;
  title: string;
  index: number;
}) {
  const { pending, toggleCompare } = useMarketplace();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => toggleCompare(id)}
      data-comparison-remove
      data-comparison-index={index}
      aria-label={`Remove ${title} from comparison`}
      className="home-text-link justify-center disabled:cursor-wait disabled:opacity-60"
    >
      <span aria-hidden="true">×</span> Remove
    </button>
  );
}

export function OmittedComparisonNotice() {
  const { omittedSelections, pending, cleanComparison } = useMarketplace();
  if (!omittedSelections) return null;
  return (
    <div className="space-y-2 rounded-control border border-border bg-home-inset p-3 text-sm leading-relaxed">
      <p>
        {omittedSelections} saved{" "}
        {omittedSelections === 1 ? "selection is" : "selections are"}{" "}
        unavailable or ineligible for this group and dates. They do not count
        toward the four-package limit.
      </p>
      <button
        type="button"
        disabled={pending}
        onClick={cleanComparison}
        className="home-text-link disabled:opacity-60"
      >
        Clear unavailable selections
      </button>
    </div>
  );
}

export function ComparisonSelection() {
  const { selected, comparisonEnabled } = useMarketplace();
  if (!comparisonEnabled) return null;
  return (
    <>
      <OmittedComparisonNotice />
      {selected.length > 0 && (
        <section
          aria-label="Comparison selection"
          className="space-y-3 border-t border-border pt-4 max-lg:fixed max-lg:inset-x-4 max-lg:bottom-[max(1rem,env(safe-area-inset-bottom))] max-lg:z-40 max-lg:rounded-card max-lg:border max-lg:border-border max-lg:bg-surface max-lg:p-4 max-lg:shadow-lift"
        >
          <h3 className="text-sm font-semibold text-primary">
            Your shortlist · {selected.length} of {comparisonLimit}
          </h3>
          <ul className="flex min-w-0 flex-col gap-3 max-lg:max-h-[38svh] max-lg:overflow-y-auto lg:grid lg:grid-cols-2">
            {selected.map((item, index) => (
              <li
                key={item.id}
                className="flex min-w-0 items-start justify-between gap-3 rounded-control bg-home-inset px-3 py-2"
              >
                <div className="min-w-0 py-1 text-sm leading-relaxed [overflow-wrap:anywhere]">
                  <p className="font-semibold text-primary">{item.title}</p>
                  <p className="text-muted">
                    {item.agencyName || "Agency not specified"}
                  </p>
                </div>
                <RemoveComparisonAction
                  id={item.id}
                  title={item.title}
                  index={index}
                />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
