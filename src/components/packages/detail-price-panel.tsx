import { T } from "@/components/discovery/locale";
import { MarketplaceLink } from "./marketplace-navigation";
import type { PublicPackage } from "@/features/packages/contracts";
import { searchBase } from "@/features/packages/paths";
import { formatNpr } from "@/features/pricing/group-quote";
import { packageSearchHref, type PackageSearch } from "@/features/search/query";
import { InquiryForm } from "./inquiry-form";

export function DetailPricePanel({
  item,
  search,
  demo,
}: {
  item: PublicPackage;
  search: PackageSearch;
  demo: boolean;
}) {
  return (
    <aside
      id="package-price-context"
      aria-label="Group price and inquiry"
      className="min-w-0 self-start overflow-hidden rounded-card border border-border bg-surface shadow-lift [overflow-wrap:anywhere] lg:sticky lg:top-28 lg:col-start-2 lg:row-start-1 lg:row-span-2"
    >
      <div className="space-y-3 border-b border-white/10 bg-primary p-4 text-white sm:p-6">
        <h2 className="text-sm font-semibold text-white">
          <T>{"Group price context"}</T>
        </h2>
        <p className="text-sm text-white/80">
          Total for your group of {search.travelers}
        </p>
        <p className="font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-tight text-white">
          {item.quote.complete
            ? formatNpr(item.quote.totalMinor)
            : "Group price not available"}
        </p>
        <p className="text-sm leading-relaxed text-white/80">
          Indicative package charges, not a booking or a guaranteed price.
        </p>
      </div>
      <div className="space-y-5 p-4 sm:p-6">
        <div className="space-y-3 text-sm leading-relaxed text-muted">
          <p>
            {item.quote.complete
              ? `${item.quote.basis === "per_person" ? "Calculated from a per-person base" : "Calculated from a fixed group base"}, with applicable mandatory charges. Optional costs are not added to this total.`
              : item.quote.reason}
          </p>
          {item.quote.complete && !item.quote.wholeTripBudgetKnown && (
            <p>
              Necessary excluded costs remain unpriced. The full trip budget is
              not known.
            </p>
          )}
        </div>
        <section
          aria-labelledby="package-availability-title"
          className="space-y-2 border-t border-border pt-4"
        >
          <h3
            id="package-availability-title"
            className="text-sm font-semibold text-primary"
          >
            Availability
          </h3>
          <p className="text-sm leading-relaxed text-muted">
            {item.availabilityLabel}
          </p>
          <p className="text-sm leading-relaxed text-muted">
            Requested dates are preferences. Agency-reported availability must
            be reconfirmed; no seats are reserved.
          </p>
        </section>
        {item.quote.complete && (
          <details className="border-t border-border pt-2">
            <summary className="flex min-h-control cursor-pointer items-center py-2 text-sm font-semibold text-primary">
              How the group total is calculated
            </summary>
            <p className="mt-3 text-sm text-muted">
              Base: {formatNpr(item.quote.baseMinor)}{" "}
              {item.quote.basis === "per_person"
                ? "per person"
                : "for the group"}
              .
            </p>
            <ul className="mt-3 space-y-3 text-sm leading-relaxed text-muted">
              {item.quote.fees.map((fee, index) => (
                <li key={`${fee.label}-${index}`}>
                  {fee.label}:{" "}
                  {fee.classification === "included"
                    ? "included in base"
                    : `${fee.amountMinor === null ? "Price not specified" : formatNpr(fee.amountMinor)} per ${fee.unit}, per ${fee.frequency} · ${fee.classification === "mandatory" ? "added to total" : "optional, not in total"}`}
                </li>
              ))}
            </ul>
          </details>
        )}
        <section
          aria-labelledby="package-inquiry-title"
          className="space-y-3 border-t border-border pt-4"
        >
          <h3
            id="package-inquiry-title"
            className="font-display text-xl text-primary"
          >
            Ask the agency
          </h3>
          <p className="text-sm leading-relaxed text-muted">
            Prepare your questions in a private draft. Nothing is sent or
            reserved, and the draft will never be submitted automatically.
          </p>
          <details>
            <summary className="min-h-control cursor-pointer py-3 text-sm font-semibold text-primary">
              Prepare inquiry draft
            </summary>
            <InquiryForm
              packageTitle={item.title}
              agencyName={item.agency.name.trim() || "the agency"}
              initialTravelers={search.travelers}
              initialStartsOn={search.startsOn}
            />
          </details>
        </section>
        <MarketplaceLink
          href={packageSearchHref(search, {}, searchBase(demo))}
          className="home-text-link"
        >
          Edit dates or group size
        </MarketplaceLink>
      </div>
    </aside>
  );
}
