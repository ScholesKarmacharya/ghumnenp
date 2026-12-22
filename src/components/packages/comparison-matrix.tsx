"use client";
import { T } from "@/components/discovery/locale";
import { useState } from "react";
import { useHydrated } from "@/components/ui/use-hydrated";
import { MarketplaceLink } from "./marketplace-navigation";
import type { ReactNode } from "react";
import type { PublicPackage } from "@/features/packages/contracts";
import type { PackageSearch } from "@/features/search/query";
import { detailHref } from "@/features/packages/paths";
import { formatNpr } from "@/features/pricing/group-quote";
import { placeLabel } from "@/features/search/applied-filters";
import { PackagePhoto } from "./package-photo";
import { RemoveComparisonAction } from "./comparison-controls";

function listed(values: readonly string[]) {
  const supplied = values.filter((value) => value.trim());
  return supplied.length ? (
    <ul className="space-y-2">
      {supplied.map((value, index) => (
        <li key={`${value}-${index}`} className="flex gap-2">
          <span aria-hidden="true">·</span>
          <span>{value}</span>
        </li>
      ))}
    </ul>
  ) : (
    "Not specified"
  );
}

export function ComparisonMatrix({
  items,
  search,
  demo,
}: {
  items: readonly PublicPackage[];
  search: PackageSearch;
  demo: boolean;
}) {
  const [highlight, setHighlight] = useState(false);
  const ready = useHydrated();
  function fingerprint(id: string, item: PublicPackage) {
    const facts: Record<string, unknown> = {
      agency: item.agency.name,
      route: item.destinations.map((d) => d.slug),
      duration: [item.days, item.nights],
      price: item.quote.complete
        ? [
            item.quote.totalMinor,
            item.quote.basis,
            item.quote.wholeTripBudgetKnown,
          ]
        : "unknown",
      included: item.inclusions
        .map((s) => s.trim())
        .filter(Boolean)
        .sort(),
      excluded: item.exclusions
        .map((s) => s.trim())
        .filter(Boolean)
        .sort(),
      departure: [...item.origins].sort(),
      availability: item.availabilityLabel,
      cancellation: item.cancellationTerms,
    };
    return JSON.stringify(facts[id] ?? "not-specified");
  }
  const rows: {
    id: string;
    label: string;
    value: (item: PublicPackage) => ReactNode;
  }[] = [
    {
      id: "agency",
      label: "Agency",
      value: (item) => item.agency.name.trim() || "Not specified",
    },
    {
      id: "route",
      label: "Destinations & route",
      value: (item) =>
        item.destinations
          .map(({ name }) => name)
          .filter(Boolean)
          .join(" → ") || "Not specified",
    },
    {
      id: "duration",
      label: "Duration",
      value: (item) =>
        item.days > 0
          ? `${item.days} days · ${item.nights} nights`
          : "Not specified",
    },
    {
      id: "price",
      label: `Total for ${search.travelers} ${search.travelers === 1 ? "traveler" : "travelers"}`,
      value: (item) => (
        <div className="space-y-3">
          <p className="font-display text-2xl leading-tight text-primary">
            {item.quote.complete
              ? formatNpr(item.quote.totalMinor)
              : "Request Quote"}
          </p>
          <p>
            {item.quote.complete
              ? `${item.quote.basis === "per_person" ? "Per-person" : "Fixed group"} rule with applicable mandatory charges.`
              : item.quote.reason || "A complete group price is not available."}
          </p>
          {item.quote.complete && !item.quote.wholeTripBudgetKnown && (
            <p className="rounded-control bg-home-inset p-3">
              Package charges only; necessary excluded costs remain unpriced.
              This is not a whole-trip budget.
            </p>
          )}
        </div>
      ),
    },
    {
      id: "included",
      label: "Included",
      value: (item) => listed(item.inclusions),
    },
    {
      id: "excluded",
      label: "Excluded",
      value: (item) => listed(item.exclusions),
    },
    {
      id: "departure",
      label: "Departure city",
      value: (item) =>
        item.origins.map(placeLabel).join(", ") || "Not specified",
    },
    {
      id: "availability",
      label: "Availability",
      value: (item) =>
        item.availabilityLabel.trim() ||
        "Agency confirmation needed; availability not specified.",
    },
    {
      id: "cancellation",
      label: "Cancellation terms",
      value: (item) =>
        item.cancellationTerms?.trim() ||
        "Not specified. Ask the agency before making arrangements.",
    },
    {
      id: "inquiry",
      label: "Inquiry",
      value: () => "Coming soon · no submission available",
    },
    ...["Transportation", "Accommodation", "Meals", "Tour guide"].map(
      (label) => ({
        id: label.toLowerCase().replaceAll(" ", "-"),
        label,
        value: () =>
          "Not separately specified. Review supplied inclusions and ask the agency.",
      }),
    ),
  ];
  return (
    <section
      aria-labelledby="comparison-table-title"
      className="min-w-0 space-y-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2
          id="comparison-table-title"
          className="font-display text-2xl text-primary"
        >
          The details, side by side
        </h2>
        <p
          id="comparison-scroll-help"
          className="max-w-reading text-sm leading-relaxed text-muted"
        >
          On narrow screens, swipe the table or focus it and use the left and
          right arrow keys. Field labels stay in view.
        </p>
      </div>
      <label className="flex min-h-control items-center gap-3 text-sm font-medium text-primary">
        <input
          type="checkbox"
          disabled={!ready}
          checked={highlight}
          onChange={(e) => setHighlight(e.currentTarget.checked)}
          className="size-4 accent-primary"
        />
        <T>{"Highlight differences"}</T>
      </label>
      <div
        role="region"
        aria-label="Scrollable package comparison"
        aria-describedby="comparison-scroll-help"
        tabIndex={0}
        className="max-w-full overflow-x-auto overscroll-x-contain rounded-card border border-border bg-white shadow-card"
      >
        <table
          aria-label="Package comparison"
          style={{
            minWidth: `calc(var(--comparison-label) + ${items.length} * var(--comparison-column))`,
          }}
          className="w-full table-fixed border-collapse text-left text-sm leading-relaxed [--comparison-column:max(10rem,calc(100vw_-_9rem))] [--comparison-label:6rem] sm:[--comparison-column:16rem] sm:[--comparison-label:9rem]"
        >
          <caption className="sr-only">
            {items.length} eligible packages compared for the same group and
            requested dates. This does not reserve seats or lock prices.
          </caption>
          <colgroup>
            <col style={{ width: "var(--comparison-label)" }} />
            {items.map((item) => (
              <col key={item.id} />
            ))}
          </colgroup>
          <thead>
            <tr>
              <th
                scope="col"
                className="sticky left-0 z-10 border-r border-b border-border bg-home-inset p-4 align-bottom font-semibold text-primary sm:p-5"
              >
                Journey details
              </th>
              {items.map((item, index) => (
                <th
                  key={item.id}
                  id={`comparison-package-${item.id}`}
                  scope="col"
                  className="border-r border-b border-border p-4 align-top font-normal last:border-r-0 sm:p-5"
                >
                  <div className="min-w-0 space-y-3 [overflow-wrap:anywhere]">
                    <div className="overflow-hidden rounded-control">
                      <PackagePhoto
                        key={item.media[0]?.image.src ?? "no-photo"}
                        photo={item.media[0]}
                        compact
                      />
                    </div>
                    <p className="flex flex-wrap gap-2 text-sm font-semibold text-muted">
                      <span>Selection {index + 1}</span>
                      {item.sponsored && (
                        <span className="text-primary">· Sponsored</span>
                      )}
                    </p>
                    <h3 className="font-display text-xl leading-tight text-primary">
                      <MarketplaceLink
                        href={detailHref(item, search, demo)}
                        kind="detail"
                        className="underline-offset-4 hover:underline"
                      >
                        {item.title || "Package title not specified"}
                      </MarketplaceLink>
                    </h3>
                    <RemoveComparisonAction
                      id={item.id}
                      title={item.title}
                      index={index}
                    />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.id}
                className={
                  highlight &&
                  new Set(items.map((item) => fingerprint(row.id, item))).size >
                    1
                    ? "bg-sand/30"
                    : row.id === "price"
                      ? "bg-ivory/60"
                      : ""
                }
              >
                <th
                  id={`comparison-field-${row.id}`}
                  scope="row"
                  aria-label={row.label}
                  className="sticky left-0 z-10 border-r border-b border-border bg-home-inset px-2 py-4 align-top font-semibold text-primary hyphens-auto sm:p-5 [overflow-wrap:anywhere]"
                >
                  {row.id === "route" || row.id === "cancellation" ? (
                    <>
                      <span className="sm:hidden">
                        {row.id === "route" ? "Route" : "Cancel terms"}
                      </span>
                      <span className="hidden sm:inline">{row.label}</span>
                    </>
                  ) : (
                    row.label
                  )}
                </th>
                {items.map((item, index) => (
                  <td
                    key={item.id}
                    headers={`comparison-field-${row.id} comparison-package-${item.id}`}
                    className="border-r border-b border-border p-4 align-top text-muted last:border-r-0 sm:p-5 [overflow-wrap:anywhere]"
                  >
                    <p
                      aria-hidden="true"
                      className="mb-3 font-semibold text-primary md:hidden"
                    >
                      {index + 1} · {item.title}
                    </p>
                    <div>{row.value(item)}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-sm leading-relaxed text-muted">
        A comparison is a planning aid, not a booking, agency verification or
        price lock. Reconfirm costs, exclusions and agency-reported availability
        before making arrangements.
      </p>
    </section>
  );
}
